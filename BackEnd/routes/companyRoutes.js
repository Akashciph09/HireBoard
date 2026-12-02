const express = require("express");
const isAuthenticated = require("../middlewares/isAuthenticated.js");
const requireRole = require("../middlewares/requireRole.js");
const { getCompany, getCompanyById, registerCompany, updateCompany } = require("../controller/companyController.js");
const { singleUpload } = require("../middlewares/multer.js");

const router = express.Router();

router.route("/register").post(isAuthenticated, requireRole("recruiter"), registerCompany);

router.route("/get").get(isAuthenticated, requireRole("recruiter"), getCompany);

router.route("/get/:id").get(isAuthenticated, requireRole("recruiter"), getCompanyById);

router.route("/update/:id").put(isAuthenticated, requireRole("recruiter"), singleUpload, updateCompany);

module.exports = router;

