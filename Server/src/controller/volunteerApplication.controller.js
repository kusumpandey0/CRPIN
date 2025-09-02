const VolunteerApplication = require("../models/volunteerApplication.model");
const { VolunteerOpp } = require("../models/volunteerOpp.model");
const { deleteFiles } = require("../utils/fileUtils");
const logger = require("../utils/logger");
const fs = require("fs");
const resFunction = require("../utils/responseHelper");

// apply for volunteer (volunteer creation)
const createVolunteerApp = async (req, res) => {
  try {
    const resumePath =
      req?.files?.volunteerResume?.length && req.files.volunteerResume[0].path;
    const resumeURL=resumePath?`${req.protocol}://${req.get("host")}/${resumePath}`:null
    const { id: volunteerOppId } = req.params;
    const {
      fullName,
      email,
      phoneNumber,
      linkedInURL,
      experience,
      heardAboutUs,
      motivation,
      availability,
    } = req.body;

    logger.info(
      "[Volunteer Application] Starting volunteer application creation",
      { volunteerOppId, email }
    );

    const volunteerOpp = await VolunteerOpp.findById(volunteerOppId);
    if (!volunteerOpp) {
      req?.files?.volunteerResume?.length &&
       await deleteFiles(req?.files?.volunteerResume);
      logger.warn("[Volunteer Application] Volunteer opportunity not found", {
        volunteerOppId,
      });
      return resFunction(res,404,"Volunteer opportunity not found",null,null,"Volunteer opportunity not found")
    }

    if (volunteerOpp.deadline < Date.now()) {
      req?.files?.volunteerResume?.length &&
      await  deleteFiles(req.files.volunteerResume);
      logger.warn(
        "[Volunteer Application] Deadline passed for volunteer opportunity",
        { volunteerOppId }
      );
     return resFunction(res,400,"Volunteer opportunity deadline has passed",null,null,"Volunteer opportunity deadline has passed")
    }


    
    const newVolunteer = new VolunteerApplication({
      volunteerOppId,
      fullName,
      email,
      phoneNumber,
      linkedInURL: linkedInURL ? linkedInURL : null,
      experience,
      heardAboutUs,
      resumeURL,
      motivation,
      availability,
    });

    await newVolunteer.save();
    volunteerOpp.volunteerApplication.push(newVolunteer._id);
    await volunteerOpp.save();

    logger.info(
      "[Volunteer Application] Volunteer application created successfully",
      { volunteerId: newVolunteer._id }
    );
    resFunction(res,200,"Volunteer application created successfully",newVolunteer,null,"Volunteer application created successfully")


  } catch (err) {
    req?.files?.volunteerResume?.length &&
     await deleteFiles(req.files.volunteerResume);
    logger.error(
      "[Volunteer Application] Volunteer application creation failed",
      { error: err.message }
    );
    resFunction(res,500,"Volunteer application registration failed",null,null,"Volunteer application registration failed")

  }
};

// fetches every volunteers in db
const fetchVolunteerApp = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    logger.info("[Volunteer Application] Fetching volunteer applications", {
      page,
      limit,
    });

    const totalVolunteerApplications =
      await VolunteerApplication.countDocuments();
    const totalPages = Math.ceil(totalVolunteerApplications / limit);
    const pagination=  {
          currentPage: page,
          totalPages,
          totalData:totalVolunteerApplications,
          limit,
          hasNext: page < totalPages,
          hasPrevious: page > 1,
        }
    const volunteersApp = await VolunteerApplication.find()
      .skip(skip)
      .limit(limit)
      .sort({ applicationDate: 1 })
      .populate({ path: "volunteerOppId", select: "title description" });
    const statusCounts = {
      Pending: await VolunteerApplication.countDocuments({ status: "pending" }),
      Approved: await VolunteerApplication.countDocuments({
        status: "approved",
      }),
      Rejected: await VolunteerApplication.countDocuments({
        status: "rejected",
      }),
    };
    if (!volunteersApp) {
      logger.warn("[Volunteer Application] No volunteer applications found");
      return resFunction(res,400,"No Volunteers to show",null,null,"No Volunteers to show")
    }

    logger.info(
      "[Volunteer Application] Volunteer applications fetched successfully",
      { count: volunteersApp.length }
    );
    return resFunction(res,200,"Volunteers' information fetched successfully",volunteersApp,pagination,"Volunteers' information fetched successfully")
   
  } catch (error) {
    logger.error(
      "[Volunteer Application] Failed to fetch volunteer applications",
      { error: error.message }
    );
    resFunction(res,500,"Volunteers Application  couldn't be fetched",null,null,"Volunteers Application  couldn't be fetched")
  }
};

// fetch particular volunteer according to id
const fetchVolunteerAppById = async (req, res) => {
  try {
    const id = req.params.id;
    logger.info(
      "[Volunteer Application] Fetching volunteer application by ID",
      { id }
    );

    const VolunteerAppFromId = await VolunteerApplication.findById(id).populate(
      { path: "volunteerOppId", select: "title description" }
    );
    if (!VolunteerAppFromId) {
      logger.warn("[Volunteer Application] Volunteer application not found", {
        id,
      });
      return resFunction(res,404,"Volunteer application not found",null,null,"Volunteer application not found")
    }

    logger.info(
      "[Volunteer Application] Volunteer application fetched successfully",
      { id }
    );
    resFunction(res,200,"Volunteer application fetched successfully",VolunteerAppFromId,null,"Volunteer application fetched successfully")
   
  } catch (error) {
    logger.error(
      "[Volunteer Application] Failed to fetch volunteer application by ID",
      { id, error: error.message }
    );
    resFunction(res,500,"Volunteer Application couldn't be fetched from id",null,null,error.message)
   
  }
};

/**
 * @function fetchVolunteerAppByOppId
 * @description Fetches a particular volunteer application by the volunteer opportunity id
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Promise} - A promise that resolves to the volunteer application if found, otherwise
 *                     it rejects with an error message
 */

const updateVolunteerApp = async (req, res) => {
  const { id: volunteerAppId } = req.params;
  const { status } = req.body;

  if(!status){
    return resFunction(res,400,"Status is required",null,null,"Status is required")
  }
  try {
    const volunteerApp = await VolunteerApplication.findById(volunteerAppId);
    if (!volunteerApp) {
      return resFunction(res,404,"Vounteer Application not found",null,null,"Vounteer Application not found")
  
    }
    const updatedVolunteerApp = await VolunteerApplication.findByIdAndUpdate(
      volunteerAppId,
      { status },
      { new: true, runValidators: true }
    );
    resFunction(res,200,"Volunteer Application updated successfully",updatedVolunteerApp,null,"Volunteer Application updated successfully")
   
  } catch (error) {
    resFunction(res,500,"Volunteer Application couldn't be updated!",null,null,error.message)
 
  }
};

// delete particular volunteer application
const deleteVolunteerApp = async (req, res) => {
  try {
    const id = req.params.id;
    logger.info(
      "[Volunteer Application] Attempting to delete volunteer application",
      { id }
    );

    const VolunteerDeleted = await VolunteerApplication.findByIdAndDelete(id);
    if (!VolunteerDeleted) {
      logger.warn(
        "[Volunteer Application] Volunteer application not found for deletion",
        { id }
      );
      return res
        .status(400)
        .json({ message: "Volunteer with this Id doesn't exist" });
    }

    logger.info(
      "[Volunteer Application] Volunteer application deleted successfully",
      { id }
    );
    return res.status(200).json({
      message: "Volunteer Application deleted successfully!",
      VolunteerDeleted,
    });
  } catch (error) {
    logger.error(
      "[Volunteer Application] Failed to delete volunteer application",
      { id, error: error.message }
    );
    res.status(500).json({ message: "Volunteer couldn't be deleted!" });
  }
};

module.exports = {
  createVolunteerApp,
  fetchVolunteerAppById,
  fetchVolunteerApp,
  deleteVolunteerApp,
  updateVolunteerApp,
};
