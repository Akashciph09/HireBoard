const path = require("node:path");
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const connectDB = require("./config/db.js");
const app = express();
const frontend = path.resolve(__dirname, "../FrontEnd/dist");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
if (process.env.CLIENT_ORIGIN) {
    app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
}

app.use("/api/v1/user", require("./routes/userRoutes.js"));
app.use("/api/v1/company", require("./routes/companyRoutes.js"));
app.use("/api/v1/job", require("./routes/jobRoutes.js"));
app.use("/api/v1/application", require("./routes/applicationRoutes.js"));
app.use("/api", (_, res) => res.status(404).json({ success: false, message: "API route not found" }));

app.use(express.static(frontend));
app.get(/.*/, (_, res) => res.sendFile(path.join(frontend, "index.html")));

async function start() {
    if (!process.env.MONGODB_URI || !process.env.SECRET_KEY) {
        throw new Error("Set MONGODB_URI and SECRET_KEY in the root .env file.");
    }
    await connectDB();
    const port = process.env.PORT || 3000;
    const server = app.listen(Number(port), () => console.log(`HireBoard listening on port ${server.address().port}`));
}

start().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});
