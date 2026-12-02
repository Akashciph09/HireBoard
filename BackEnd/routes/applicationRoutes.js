const express = require("express");
const isAuthenticated = require("../middlewares/isAuthenticated.js");
const requireRole = require("../middlewares/requireRole.js");
const { applyJob, getApplicants, getAppliedJobs, updateStatus } = require("../controller/applicationController.js");


const router = express.Router();

router.route("/apply/:id").post(isAuthenticated, requireRole("student"), applyJob);

router.route("/get").get(isAuthenticated, requireRole("student"), getAppliedJobs);

router.route("/:id/applicants").get(isAuthenticated, requireRole("recruiter"), getApplicants);

router.route("/status/:id/update").post(isAuthenticated, requireRole("recruiter"), updateStatus);

module.exports = router;

