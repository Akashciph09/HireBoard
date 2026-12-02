const { isObjectIdOrHexString } = require("mongoose");
const ApplicationModel = require("../models/applicationModel.js");
const CompanyModel = require("../models/companyModel.js");
const JobModel = require("../models/jobModel.js");


//for admins
const postJob = async (req,res)=>{
    try{
        const {title, description, requirements, salary, location, jobType, experience, position, companyId}=req.body;
        const userId=req.id;
        if(!title || !description || !requirements || !salary || !location || !jobType || !experience || !position || !companyId){
            return res.status(400).json({
                message:"Something is missing",
                success:false
            })
        };
        if (!isObjectIdOrHexString(companyId)) {
            return res.status(400).json({ message: "Invalid company ID", success: false });
        }
        if (!(await CompanyModel.exists({ _id: companyId, userId }))) {
            return res.status(404).json({ message: "Company not found", success: false });
        }
        const job = await JobModel.create({
            title,
            description,
            requirements: requirements.split(","),
            salary: Number(salary),
            location,
            jobType,
            experienceLevel:experience,
            position,
            company:companyId,
            created_by:userId
        })
        return res.status(201).json({
            message:"New job created successfully",
            job,
            success:true
        })
    }
    catch(err){
        console.error("Error:", err);
        return res.status(500).json({
            success:false,
            message:"Internal Server Error"
        })
    }
}

// for students
const getAllJobs = async (req,res)=>{
    try{
        const keyword = req.query.keyword || "";
        const query = {
            $or:[
                {title:{$regex:keyword, $options:"i"}},
                {description:{$regex:keyword, $options:"i"}}
            ]
        };
        const jobs = await JobModel.find(query).select("-applications").populate({
            path:"company"
        }).sort({createdAt:-1});
        if(!jobs){
            return res.status(404).json({
                message:"Job not found",
                success:false
            })
        };
        return res.status(200).json({
            jobs,
            success:true
        })
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:"Internal Server Error"
        })
    }
}

// for students
const getJobById = async (req,res)=>{
    try{
        const jobId = req.params.id;
        const job = await JobModel.findById(jobId).lean();
        if(!job){
            return res.status(404).json({
                message:"Job not found",
                success:false
            })
        };
        const { applications = [], ...jobDetails } = job;
        return res.status(200).json({
            job: {
                ...jobDetails,
                applicantCount: applications.length,
                hasApplied: Boolean(await ApplicationModel.exists({ job: jobId, applicant: req.id }))
            },
            success:true
        })
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:"Internal Server Error"
        })
    }
}

//for how many jobs are created by the admins
const getAdminJobs = async (req , res) =>{
    try{
        const adminId = req.id;
        const jobs = await JobModel.find({created_by:adminId}).populate({
            path:"company",
            createdAt:-1
        });
        if(!jobs){
            return res.status(404).json({
                message:"Jobs not found",
                success:false
            })
        };
        return res.status(200).json({
            jobs,
            success:true
        })
    }
    catch(err){
        return res.status(500).json({
            success:false,
            message:"Internal Server Error"
        })
    }
}

module.exports = { postJob , getAllJobs , getJobById, getAdminJobs };
