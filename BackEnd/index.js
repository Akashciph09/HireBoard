const path = require("node:path");
const express = require("express");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const app = require("../app.cjs");
const connectDB = require("./config/db.js");
const frontend = path.resolve(__dirname, "../FrontEnd/dist");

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
