const { Job } = require("../models/job.model");
const JobApplication = require("../models/jobApplication.model");
const fs = require("fs");
const logger = require("../utils/logger");
const { deleteFiles } = require("../utils/fileUtils");
const resFunction = require("../utils/responseHelper");

const jobApplicationCreation = async (req, res) => {
  console.log(req.files)
  const coverLetterPath = req?.files?.jobCoverLetter[0]?.path;
  const resumePath = req?.files?.jobResume[0]?.path;
  const jobId = req?.params?.id;
  
  try {
    const {
      fullName,
      email,
      phoneNumber,
      linkedInURL,
      experience,
      heardAboutUs,
    } = req.body;

    logger.info("[JobApplication] Starting job application creation", {
      jobId,
      email,
    });

    const job = await Job.findById(jobId);
    if (!job) {
      coverLetterPath && fs.unlink(coverLetterPath);
      resumePath && fs.unlink(resumePath);
      logger.warn("[JobApplication] Job not found", { jobId });
      return resFunction(res,404,"Job not found",null,null,"Job not found");
    }

    if (Date.now() > job.deadline) {
      logger.warn("[JobApplication] Job deadline has passed", {
        jobId,
        deadline: job.deadline,
      });
      return resFunction(res,400,"Job deadline has passed",null,null,"Job deadline has passed");
    }

    const resumeURL=resumePath? `${req.protocol}://${req.get("host")}/${resumePath}`:null;
    const coverLetterURL=coverLetterPath? `${req.protocol}://${req.get("host")}/${coverLetterPath}`:null;

    const newJob = new JobApplication({
      jobId,
      fullName,
      email,
      phoneNumber,
      linkedInURL: linkedInURL ? linkedInURL : null,
      experience,
      heardAboutUs,
      resumeURL,
      coverLetterURL,
    });

    const savedJob = await newJob.save();
    await Job.findByIdAndUpdate(jobId, {
      $push: { jobApplications: savedJob._id },
    });

    logger.info("[JobApplication] Job application created successfully", {
      jobApplicationId: savedJob._id,
    });
    resFunction(res,200,"job application registered successfully!",savedJob,null,"job application registered successfully!");
   
  } catch (err) {
       coverLetterPath && fs.unlink(coverLetterPath);
      resumePath && fs.unlink(resumePath);
    
    logger.error("[JobApplication] Job application creation failed", {
      jobId: req?.params?.id,
      error: err.message,
    });
    resFunction(res,500,"Job application couldn't be registered",null,null,err.message);
 
  }
};

const jobApplicationsFetch = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    logger.info("[JobApplication] Fetching job applications", { page, limit });

    const totalJobApplications = await JobApplication.countDocuments();
    const totalPages = Math.ceil(totalJobApplications / limit);
    const  pagination={
      currentPage: page,
      totalPages,
      totalData:totalJobApplications,
      limit,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    }
    const Jobs = await JobApplication.find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .populate({path:"jobId",select:"title"}).exec();

    if (!Jobs || Jobs.length === 0) {
      logger.warn("[JobApplication] No job applications found", {
        page,
        limit,
      });
      return resFunction(res,200,"No Jobs to show",[],null,"No Jobs to show");
    }

    const statusCounts = {
      New: await JobApplication.countDocuments({ status: "new" }),
      Reviewed: await JobApplication.countDocuments({ status: "reviewed" }),
      Interviewing: await JobApplication.countDocuments({
        status: "interviewing",
      }),
      Hired: await JobApplication.countDocuments({ status: "hired" }),
      Rejected: await JobApplication.countDocuments({ status: "rejected" }),
    };

    logger.info("[JobApplication] Job applications fetched successfully", {
      count: Jobs.length,
    });
    resFunction(res,200,"Jobs information fetched successfully",Jobs,pagination,null);
  
  } catch (error) {
    logger.error("[JobApplication] Failed to fetch job applications", {
      error: error.message,
    });
    resFunction(res,500,"Jobs' information couldn't be fetched!",null,null,error.message);
  }
};

const jobApplicationFetchById = async (req, res) => {
  try {
    const id = req?.params?.id;
    logger.info("[JobApplication] Fetching job application by ID", { id });

    const JobFromId = await JobApplication.findById(id);
    if (!JobFromId) {
      logger.warn("[JobApplication] Job application not found", { id });
      return res
        .status(404)
        .json({ message: "Job with this id doesn't exist" });
    }

    logger.info("[JobApplication] Job application fetched successfully", {
      id,
    });
    return resFunction(res,200,"Job's information fetched from Job's id",JobFromId,null,"Job's information fetched from Job's id");
  } catch (error) {
    logger.error("[JobApplication] Failed to fetch job application by ID", {
      id: req?.params?.id,
      error: error.message,
    });
    resFunction(res,500,"Job's information couldn't be fetched from id!",null,null,error.message);

  }
};

const jobApplicationUpdate = async (req, res) => {
  console.log(req.params.id,req.body);
  try {
    const id = req?.params?.id;
    const { status } = req.body;

    const updatedJobApplication = await JobApplication.findByIdAndUpdate(
      id,
      {
        $set: { status },
      },
      {
        new: true,
        runValidators: true,
      }
    );
    logger.info(
      "[JobApplication] Job application's status updted successfully",
      {
        jobApplicationId: id,
      }
    );
    resFunction(res,200,"Job Application's status updated  successfully!",updatedJobApplication,null,"Job Application's status updated  successfully!");
 
  } catch (error) {
    logger.error("[JobApplication] Failed to update job application status", {
      id: req?.params?.id,
      error: error.message,
    });
    resFunction(res,500,"Job Application's status couldn't be updated!",null,null,error.message);
    
  }
};

const jobApplicationDelete = async (req, res) => {
  try {
    const id = req?.params?.id;
    logger.info("[JobApplication] Starting job application deletion", { id });

    const jobDeleted = await JobApplication.findByIdAndDelete(id);
    if (!jobDeleted) {
      logger.warn("[JobApplication] Job application not found for deletion", {
        id,
      });
      return resFunction(res,404,"Job Application not found",null,null,"Job Application not found");
    }

    if (jobDeleted.resumeURL && fs.existsSync(jobDeleted.resumeURL)) {
      fs.unlinkSync(jobDeleted.resumeURL);
      logger.info("[JobApplication] Deleted resume file", {
        id,
        file: jobDeleted.resumeURL,
      });
    }
    if (jobDeleted.coverLetterURL && fs.existsSync(jobDeleted.coverLetterURL)) {
      fs.unlinkSync(jobDeleted.coverLetterURL);
      logger.info("[JobApplication] Deleted cover letter file", {
        id,
        file: jobDeleted.coverLetterURL,
      });
    }

    logger.info("[JobApplication] Job application deleted successfully", {
      id,
    });
    resFunction(res,200,"Job Application deleted successfully!",null,null,"Job Application deleted successfully!");
    
  } catch (error) {
    logger.error("[JobApplication] Failed to delete job application", {
      id: req?.params?.id,
      error: error.message,
    });
    resFunction(res,500,"Job Application couldn't be deleted!",null,null,error.message);
  }
};

module.exports = {
  jobApplicationCreation,
  jobApplicationsFetch,
  jobApplicationFetchById,
  jobApplicationDelete,
  jobApplicationUpdate,
};
