const express = require("express");
const isAuthenticated = require("../middlewares/isAuthenticated.js");
const requireRole = require("../middlewares/requireRole.js");
const { getAdminJobs, getAllJobs, getJobById, postJob } = require("../controller/jobController.js");


const router = express.Router();

router.route("/post").post(isAuthenticated, requireRole("recruiter"), postJob);

router.route("/get").get(isAuthenticated, getAllJobs);

router.route("/getadminjobs").get(isAuthenticated, requireRole("recruiter"), getAdminJobs);

router.route("/get/:id").get(isAuthenticated, getJobById);

module.exports = router;

