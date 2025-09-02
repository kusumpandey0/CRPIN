const { Job } = require("../models/job.model");
const JobApplication = require("../models/jobApplication.model");
const logger = require("../utils/logger");
const resFunction = require("../utils/responseHelper");
const fs = require("fs").promises;

/**
 * Creates a new job
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Promise<void>}
 */
const createJob = async (req, res) => {
  try {
    const {
      title,
      department,
      email,
      phone,
      description,
      benefits,
      responsibilities,
      requirements,
      jobType,
      location,
      isUrgent,
      salary,
      deadline,
      status,
    } = req.body;

    logger.info("[Job] Starting job creation", { title });
 
  if( new Date(deadline) < Date.now()){
    return resFunction(res,400,"Deadline cannot be in the past",null,null,"Deadline cannot be in the past");
  }

    const newJob = new Job({
      title,
      description,
      department,
      email,
      phone,
      benefits,
      responsibilities,
      requirements,
      jobType,
      location,
      salary,
      deadline,
      status,
      isUrgent,
    });


    await newJob.save();
    logger.info("[Job] Job created successfully", { jobId: newJob._id });
    resFunction(res, 201, "Job registered successfully!", newJob,null,null);
    
  } catch (error) {
    logger.error("[Job] Job creation failed", { error: error.message });
    resFunction(res,500,"Job couldn't be created",null,null,"Job couldn't be created");
 
  }
};

/**
 * Fetches all open jobs
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Promise<void>}
 */
const fetchOpenJobs = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 100;
  const skip = (page - 1) * limit;
  
  try {
    const totalJobs = await Job.countDocuments();
    const totalPages = Math.ceil(totalJobs / limit);
    const pagination={
      currentPage: page,
      totalPages,
      totalData:totalJobs,
      limit,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    }
    const openJobs = await Job.find({ status: "open" })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .populate([
        {
          path: "jobApplications",
          select: "fullName",
        },
      ]);
      resFunction(res,200,"Open jobs fetched successfully",openJobs,pagination,"Open jobs fetched successfully");
 
  } catch (error) {
    resFunction(res,500,"Error fetching open jobs",null,null,"Error fetching open jobs");
  
  }
};

/**
 * Fetches all jobs from the database in a paginated manner with a default limit of 5.
 * Jobs are sorted by creation date in descending order and populated with tags, categories,
 * and job applications. Responds with the paginated job data or an error message.
 *
 * @param {Object} req - The request object containing page and limit query parameters.
 * @param {Object} res - The response object used to send back the appropriate HTTP response.
 * @returns {Promise<void>}
 */

const fetchAllJobs = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const skip = (page - 1) * limit;
  try {
    logger.info("[Job] Fetching jobs", { page, limit });

    const totalJobs = await Job.countDocuments();
    const totalPages = Math.ceil(totalJobs / limit);
    const pagination={
      currentPage: page,
      totalPages,
      totalData: totalJobs,
      limit,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    }

    const jobs = await Job.find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .populate([
        {
          path: "jobApplications",
          select: "fullName",
        },
      ]);
      console.log(jobs);
    if (!jobs || jobs.length === 0) {
      logger.warn("[Job] No jobs found", { page, limit });
      return resFunction(res,200,"No jobs found",[],null,"No jobs found");
      
    } else {
      logger.info("[Job] Jobs fetched successfully", { count: jobs.length });
      resFunction(res,200,"Jobs fetched successfully!",jobs,pagination,null);
    }
  } catch (error) {
    logger.error("[Job] Failed to fetch jobs", { error: error.message });
    resFunction(res,500,"jobs couldn't be fetched",null,null,"jobs couldn't be fetched");
    
  }
};

const fetchJobById = async (req, res) => {
  const { id: jobId } = req.params;
  console.log(jobId)
  try {
    logger.info("[Job] Fetching job by ID", { jobId });

    const job = await Job.findById(jobId)
      .populate("jobApplications")
      .populate([
        {
          path: "jobApplications",
          select: "fullName",
        },
      ]);

    if (!job) {
      logger.warn("[Job] Job not found", { jobId });
      return resFunction(res,404,"Job not found",null,null,"Job not found");
    }

    logger.info("[Job] Job fetched successfully", { jobId });
    resFunction(res,200,"Job fetched successfully",job,null,"Job fetched successfully");
  } catch (err) {
    logger.error("[Job] Failed to fetch job by ID", {
      jobId,
      error: err.message,
    });
    resFunction(res,500,"Job couldn't be fetched",null,null,err.message);
  }
};

/**
 * Updates a job with the given ID using the provided data. Validates inputs such as job type and deadline,
 * and handles tags and categories updates as needed. Responds with the updated job information or an error message.
 *
 * @param {Object} req - Express request object, containing job ID in params and update data in body.
 * @param {Object} res - Express response object for sending responses.
 * @returns {Promise<void>}
 */

const updateJob = async (req, res) => {
  const { id: jobId } = req.params;
  console.log(req.body);
  const {
    title,
    department,
    email,
    phone,
    description,
    benefits,
    responsibilities,
    requirements,
    jobType,
    location,
    salary,
    deadline,
    status,
    isUrgent
  } = req.body;

  try {
    logger.info("[Job] Starting job update", { jobId });

    // Find the job by ID
    const job = await Job.findById(jobId);
    if (!job) {
      logger.warn("[Job] Job not found for update", { jobId });
      return resFunction(res,404,"Job not found",null,null,"Job not found");
    }

    // Prevent setting deadline to a past date
    if (deadline) {
      const newDeadline = new Date(deadline);
      const now = new Date();
      if (newDeadline < now) {
        logger.warn("[Job] Attempted to set past deadline", {
          jobId,
          deadline,
        });
        return resFunction(res,400,"Cannot set deadline to a past date",null,null,"Cannot set deadline to a past date");
      }
    }

    const updatedData = {
      title,
      department,
      email,
      phone,
      description,
      benefits,
      responsibilities,
      requirements,
      jobType,
      location,
      salary,
      deadline,
      status,
      isUrgent
    };


    const updatedJob = await Job.findByIdAndUpdate(
      jobId,
      { $set: updatedData },
      { new: true, runValidators: false }
    );

    if (!updatedJob) {
      logger.warn("[Job] Job not found during update", { jobId });
      return resFunction(res,404,"Job not found",null,null,"Job not found");
    }

    logger.info("[Job] Job updated successfully", { jobId });
    resFunction(res,200,"Job updated successfully",updatedJob,null,"Job updated successfully");
  } catch (error) {
    logger.error("[Job] Failed to update job", { jobId, error: error.message });
    console.log(error);
    resFunction(res,500,"Job couldn't be updated",null,null,error.message);
   
  }
};

/**
 * Fetches a job by its ID and returns the job applications associated with it.
 * @param {Object} req - Express request object containing the job ID in params.
 * @param {Object} res - Express response object for sending responses.
 * @returns {Promise<void>}
 */
const fetchJobApplicationByJobId = async (req, res) => {
  const { id: jobId } = req.params;
  try{
    const jobApplications = await Job.findById(jobId)
    .select("jobApplications")
    .populate("jobApplications");
    resFunction(res,200,"Job fetched successfully",jobApplications,null,"Job fetched successfully");
  }catch(error){
    resFunction(res,500,"Job couldn't be fetched",null,null,error.message);
  }
 
};

const deleteJob = async (req, res) => {
  const id=req.params?.id;
  try{
  
      const job=await Job.findById(id).select("jobApplications").populate("jobApplications");
    console.log('hello',job);
    if(!job){
      return resFunction(res,404,"Job not found",null,null,"Job not found");
    }
    if(job?.jobApplications?.length>0){
      for(const jobApplication of job?.jobApplications){
        if(jobApplication.resumeURL && fs.access(jobApplication.resumeURL.split(`${req.protocol}://${req.get("host")}/`)[1])){
          await fs.unlink(jobApplication.resumeURL.split(`${req.protocol}://${req.get("host")}/`)[1]);
         }
         if(jobApplication.coverLetterURL && fs.access(jobApplication.coverLetterURL.split(`${req.protocol}://${req.get("host")}/`)[1])){
           await fs.unlink(jobApplication.coverLetterURL.split(`${req.protocol}://${req.get("host")}/`)[1]);
         }
         await JobApplication.findByIdAndDelete(jobApplication._id);
      }
    }

    const deletedJob = await Job.findByIdAndDelete(id);

logger.info("[Job] Job deleted successfully", { id });
    resFunction(res,200,"Job and its applications deleted successfully",null,null,"Job and its applications deleted successfully");
  }
  catch(err){
    resFunction(res,500,"Job couldn't be deleted",null,null,err.message);
  }
};

module.exports = {
  createJob,
  fetchAllJobs,
  fetchJobById,
  updateJob,
  fetchOpenJobs,
  fetchJobApplicationByJobId,
  deleteJob
};
