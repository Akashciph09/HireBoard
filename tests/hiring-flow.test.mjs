import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { createInterface } from "node:readline";
import { test } from "node:test";
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

test("recruiter posts a job and the applicant sees the updated status", { timeout: 30000 }, async (t) => {
    const database = `hireboard_test_${randomBytes(8).toString("hex")}`;
    const mongoUrl = new URL(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017");
    mongoUrl.pathname = `/${database}`;
    const db = await mongoose.createConnection(mongoUrl.href, { serverSelectionTimeoutMS: 5000 }).asPromise();
    const server = spawn(process.execPath, ["BackEnd/index.js"], {
        env: { ...process.env, NODE_ENV: "test", PORT: "0", MONGODB_URI: mongoUrl.href, SECRET_KEY: randomBytes(32).toString("hex") },
        stdio: ["ignore", "pipe", "inherit"],
    });
    const exited = once(server, "exit");
    t.after(async () => {
        server.kill();
        await exited;
        try {
            await db.dropDatabase();
        } finally {
            await db.close();
        }
    });

    const lines = createInterface({ input: server.stdout });
    const port = await Promise.race([
        once(lines, "line").then(([line]) => line.match(/listening on port (\d+)/)?.[1]),
        exited.then(([code]) => { throw new Error(`Server exited with status ${code}`); }),
    ]);
    assert.ok(port, "server should report its listening port");
    const origin = `http://localhost:${port}`;

    async function request(path, expected, { method = "GET", cookie, body } = {}) {
        const response = await fetch(`${origin}/api/v1/${path}`, {
            method,
            headers: { ...(cookie && { Cookie: cookie }), ...(body && { "Content-Type": "application/json" }) },
            body: body && JSON.stringify(body),
        });
        const data = await response.json();
        assert.equal(response.status, expected, `${method} ${path}: ${JSON.stringify(data)}`);
        return { data, response };
    }

    async function account(name, role) {
        const credentials = { email: `${name}@example.test`, password: "test-password", role };
        await request("user/register", 200, {
            method: "POST",
            body: { ...credentials, fullname: name, phoneNumber: 1234567890 },
        });
        const { response } = await request("user/login", 200, { method: "POST", body: credentials });
        const token = response.headers.get("set-cookie");
        assert.match(token, /HttpOnly/i);
        return token.split(";")[0];
    }

    const recruiter = await account("recruiter", "recruiter");
    const otherRecruiter = await account("other-recruiter", "recruiter");
    const applicant = await account("applicant", "student");
    const { data: { company } } = await request("company/register", 201, {
        method: "POST", cookie: recruiter, body: { companyName: "Example Company" },
    });
    const vacancy = {
        title: "Software Engineer", description: "Build the product", requirements: "JavaScript",
        salary: 10, location: "Remote", jobType: "Full-time", experience: 1, position: 1, companyId: company._id,
    };
    await request("company/get", 403, { cookie: applicant });
    await request("job/post", 400, {
        method: "POST", cookie: recruiter, body: { ...vacancy, companyId: "invalid" },
    });
    await request("job/post", 403, { method: "POST", cookie: applicant, body: vacancy });
    await request("job/post", 404, { method: "POST", cookie: otherRecruiter, body: vacancy });
    await request(`company/update/${company._id}`, 404, {
        method: "PUT", cookie: otherRecruiter, body: { name: "Changed Company" },
    });
    const { data: { job } } = await request("job/post", 201, { method: "POST", cookie: recruiter, body: vacancy });

    const { data: { jobs } } = await request("job/get?keyword=Software", 200, { cookie: applicant });
    assert.ok(jobs.some(({ _id }) => _id === job._id));
    await request(`application/apply/${job._id}`, 403, { method: "POST", cookie: recruiter });
    await request(`application/apply/${job._id}`, 201, { method: "POST", cookie: applicant });
    const { data: { job: detail } } = await request(`job/get/${job._id}`, 200, { cookie: applicant });
    assert.equal(detail.hasApplied, true);
    assert.equal(detail.applicantCount, 1);
    assert.equal(detail.applications, undefined);

    const applicantsPath = `application/${job._id}/applicants`;
    await request(applicantsPath, 403, { cookie: applicant });
    await request(applicantsPath, 404, { cookie: otherRecruiter });
    const { data } = await request(applicantsPath, 200, { cookie: recruiter });
    const [application] = data.job.applications;
    assert.equal(application.applicant.fullname, "applicant");
    assert.equal(application.applicant.password, undefined);
    assert.equal(application.status, "pending");

    const statusPath = `application/status/${application._id}/update`;
    await request(statusPath, 403, { method: "POST", cookie: applicant, body: { status: "Accepted" } });
    await request(statusPath, 404, { method: "POST", cookie: otherRecruiter, body: { status: "Accepted" } });
    await request(statusPath, 200, { method: "POST", cookie: recruiter, body: { status: "Accepted" } });
    const { data: history } = await request("application/get", 200, { cookie: applicant });
    assert.equal(history.application.find(({ _id }) => _id === application._id)?.status, "accepted");
});
