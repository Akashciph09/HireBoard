const fs = require("node:fs");
const path = require("node:path");
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const connectDB = require("./BackEnd/config/db.js");
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
if (process.env.CLIENT_ORIGIN) {
    app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
}

app.use("/api/v1", async (_, res, next) => {
    try {
        if (!process.env.MONGODB_URI || !process.env.SECRET_KEY) {
            throw new Error("Missing MONGODB_URI or SECRET_KEY");
        }
        await connectDB();
        next();
    } catch (error) {
        console.error("HireBoard database startup failed", {
            type: error.name,
            code: error.code,
            configured: Boolean(process.env.MONGODB_URI && process.env.SECRET_KEY)
        });
        res.status(503).json({ success: false, message: "Database unavailable" });
    }
});

app.use("/api/v1/user", require("./BackEnd/routes/userRoutes.js"));
app.use("/api/v1/company", require("./BackEnd/routes/companyRoutes.js"));
app.use("/api/v1/job", require("./BackEnd/routes/jobRoutes.js"));
app.use("/api/v1/application", require("./BackEnd/routes/applicationRoutes.js"));
app.use("/api", (_, res) => res.status(404).json({ success: false, message: "API route not found" }));

if (process.env.VERCEL) {
    app.get("/", (_, res, next) => {
        fs.readFile(path.join(__dirname, "public/index.html"), (error, page) => {
            if (error) return next(error);
            res.type("html").send(page);
        });
    });
}

module.exports = app;
