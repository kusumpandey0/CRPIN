const { VolunteerOpp } = require("../models/volunteerOpp.model");
const { createCategory } = require("./categories.controller");
const { tagsAdd } = require("./tags.controller");
const logger = require("../utils/logger");
const resFunction = require("../utils/responseHelper");
const fs = require("fs").promises;
const fsa = require("fs");
const VolunteerApplication = require("../models/volunteerApplication.model");
const createVolunteerOpp = async (req, res) => {
  try {
    const {
      title,
      categories,
      timeCommitment,
      duration,
      description,
      address,
      deadline,
      benefits,
      responsibilities,
      requirements,
      isUrgent,
      status,
    } = req.body;

    logger.info(
      "[Volunteer Opportunity] Starting volunteer opportunity creation",
      { title }
    );

    //getting imageUrl if file is present
    const imageUrl = req.files[0]?.path
      ? `${req.protocol}://${req.get("host")}/${req.files[0]?.path}`
      : null;

    const categoriesArr = Array.isArray(categories) ? categories : [categories];
    const categoryIds = categoriesArr?.length
      ? await createCategory(categoriesArr)
      : [];

    //checking whether deadline is in the future
    if (new Date(deadline) < Date.now()) {
      return resFunction(
        res,
        400,
        "Deadline cannot be in the past",
        null,
        null,
        "Deadline cannot be in the past"
      );
    }

    const newVolunteerOpp = new VolunteerOpp({
      title,
      timeCommitment,
      duration,
      description,
      address,
      deadline,
      categories: categoryIds,
      benefits,
      responsibilities,
      requirements,
      imageUrl,
      isUrgent,
      status,
    });

    await newVolunteerOpp.save();
    logger.info(
      "[Volunteer Opportunity] Volunteer opportunity created successfully",
      { volunteerOppId: newVolunteerOpp._id }
    );
    resFunction(
      res,
      201,
      "Volunteer opportunity created successfully",
      newVolunteerOpp,
      null,
      null
    );
  } catch (error) {
    if (req.files[0]?.path) {
      await fs.unlink(req.files[0].path);
    }
    logger.error(
      "[Volunteer Opportunity] Volunteer opportunity creation failed",
      { error: error.message }
    );
    resFunction(
      res,
      500,
      "Volunteer opportunity creation failed",
      null,
      null,
      error.message
    );
  }
};

//fetch only open volunteer opportunities
const fetchOpenVolunteerOpp = async (req, res) => {
  const page = req.query.page || 1;
  const limit = req.query.limit || 10;
  const skip = (page - 1) * limit;

  try {
    logger.info("[Volunteer Opportunity] Fetching volunteer opportunities", {
      page,
      limit,
    });

    const totalVolunteerOpp = await VolunteerOpp.find({
      status: "open",
    }).countDocuments();
    const totalPages = Math.ceil(totalVolunteerOpp / limit);
    const pagination = {
      currentPage: page,
      totalPages,
      totalData: totalVolunteerOpp,
      limit,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    };
    const volunteerOpp = await VolunteerOpp.find({ status: "open" })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .populate([
        { path: "categories", select: "name" },
        { path: "volunteerApplication" },
      ]);

    if (!volunteerOpp || volunteerOpp.length === 0) {
      logger.warn(
        "[Volunteer Opportunity] No open volunteer opportunities found",
        {
          page,
          limit,
        }
      );
      return resFunction(
        res,
        404,
        "No open volunteer opportunities found",
        [],
        null,
        "No open volunteer opportunities found"
      );
    }

    logger.info(
      "[Volunteer Opportunity] Volunteer opportunities(open) fetched successfully",
      { count: volunteerOpp.length }
    );
    resFunction(
      res,
      200,
      "Volunteer opportunities(open) fetched successfully",
      volunteerOpp,
      pagination,
      null
    );
  } catch (error) {
    logger.error(
      "[Volunteer Opportunity] Failed to fetch open volunteer opportunities(open)",
      { error: error.message }
    );
    resFunction(
      res,
      500,
      "Volunteer opportunities(open) fetching failed",
      null,
      null,
      error.message
    );
  }
};

const fetchVolunteerOpp = async (req, res) => {
  const page = req.query.page || 1;
  const limit = req.query.limit || 10;
  const skip = (page - 1) * limit;

  try {
    logger.info("[Volunteer Opportunity] Fetching volunteer opportunities", {
      page,
      limit,
    });

    const totalVolunteerOpp = await VolunteerOpp.countDocuments();
    const totalPages = Math.ceil(totalVolunteerOpp / limit);
    const pagination = {
      currentPage: page,
      totalPages,
      totalData: totalVolunteerOpp,
      limit,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    };
    const volunteerOpp = await VolunteerOpp.find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .populate([
        { path: "categories", select: "name" },
        { path: "volunteerApplication" },
      ]);

    if (!volunteerOpp || volunteerOpp.length === 0) {
      logger.warn("[Volunteer Opportunity] No volunteer opportunities found", {
        page,
        limit,
      });
      return resFunction(
        res,
        200,
        "No volunteer opportunities found",
        [],
        null,
        "No volunteer opportunities found"
      );
    }

    logger.info(
      "[Volunteer Opportunity] Volunteer opportunities fetched successfully",
      { count: volunteerOpp.length }
    );
    resFunction(
      res,
      200,
      "Volunteer opportunities fetched successfully",
      volunteerOpp,
      pagination,
      null
    );
  } catch (error) {
    logger.error(
      "[Volunteer Opportunity] Failed to fetch volunteer opportunities",
      { error: error.message }
    );
    resFunction(
      res,
      500,
      "Volunteer opportunities fetching failed",
      null,
      null,
      error.message
    );
  }
};

const fetchVolunteerOppById = async (req, res) => {
  try {
    const id = req.params?.id;
    logger.info(
      "[Volunteer Opportunity] Fetching volunteer opportunity by ID",
      { id }
    );

    const volunteerOpp = await VolunteerOpp.findById(id).populate([
      { path: "categories", select: "name" },
      { path: "volunteerApplication" },
    ]);

    if (!volunteerOpp) {
      logger.warn("[Volunteer Opportunity] Volunteer opportunity not found", {
        id,
      });
      return resFunction(
        res,
        404,
        "Volunteer opportunity not found",
        null,
        null,
        "Volunteer opportunity not found"
      );
    }

    logger.info(
      "[Volunteer Opportunity] Volunteer opportunity fetched successfully by ID",
      { id }
    );
    resFunction(
      res,
      200,
      "Volunteer opportunity fetched successfully by id",
      volunteerOpp,
      null,
      "Volunteer opportunity fetched successfully by id"
    );
  } catch (err) {
    logger.error(
      "[Volunteer Opportunity] Failed to fetch volunteer opportunity by ID",
      { id: req.params.id, error: err.message }
    );
    res.status(500).json({
      message: "Volunteer opportunity fetching by id failed",
      error: err.message,
    });
  }
};

const updateVolunteerOpp = async (req, res) => {
  const { id: volunteerOppId } = req.params;
  const {
    title,
    categories,
    timeCommitment,
    duration,
    description,
    address,
    deadline,
    contact,
    tags,
    benefits,
    responsibilities,
    requirements,
    isUrgent,
    imageUrl,
  } = req.body;

  logger.info("[Volunteer Opportunity] Starting volunteer opportunity update", {
    volunteerOppId,
  });

  try {
    const volunteerOpp = await VolunteerOpp.findById(volunteerOppId);
    if (!volunteerOpp && req.files[0]?.path) {
      try {
        await fs.access(req.files[0].path);
        await fs.unlink(req.files[0].path);
      } catch (error) {
        throw new Error("Error deleting the image", error);
      }
      logger.warn(
        "[Volunteer Opportunity] Volunteer opportunity not found for update",
        { volunteerOppId }
      );

      return resFunction(
        res,
        404,
        "Volunteer opportunity not found for update",
        null,
        null,
        "Volunteer opportunity not found for update"
      );
    }

    //if image is comming from req.files and if there is image already in the volunteerOpp delete it
    // else if there is imageUrl add it to the volunteerOpp
    let tempImageUrl = null;
    if (req.files[0]?.path) {
      try {
        const filePath = (volunteerOpp?.imageUrl).split(
          `${req.protocol}://${req.get("host")}/`
        )[1];

        await fs.access(filePath);
        await fs.unlink(filePath);
        tempImageUrl = `${req.protocol}://${req.get("host")}/${
          req.files[0]?.path
        }`;
      } catch (err) {
        tempImageUrl = `${req.protocol}://${req.get("host")}/${
          req.files[0]?.path
        }`;
      }
    } else if (imageUrl) {
      tempImageUrl = imageUrl;
    }

    const updateData = {
      title,
      categories: Array.isArray(categories) ? categories : [categories],
      timeCommitment,
      duration,
      description,
      address,
      deadline,
      contact,
      tags,
      benefits,
      responsibilities,
      requirements,
      isUrgent,
      imageUrl: tempImageUrl,
    };

    const categoryIds =
      updateData.categories?.length &&
      (await createCategory(updateData.categories));
    updateData.categories = categoryIds;

    const tagIds = tags?.length && (await tagsAdd(tags));
    updateData.tags = tagIds;

    const updatedVolunteerOpp = await VolunteerOpp.findByIdAndUpdate(
      volunteerOppId,
      updateData,
      { new: true }
    );
    logger.info(
      "[Volunteer Opportunity] Volunteer opportunity updated successfully",
      { volunteerOppId }
    );
    resFunction(
      res,
      200,
      "Volunteer opportunity updated successfully",
      updatedVolunteerOpp,
      null,
      "Volunteer opportunity updated successfully"
    );
  } catch (err) {
    logger.error(
      "[Volunteer Opportunity] Failed to update volunteer opportunity",
      { volunteerOppId, error: err.message }
    );
    resFunction(
      res,
      500,
      "Volunteer opportunity updating by id failed",
      null,
      null,
      "Volunteer opportunity updating by id failed"
    );
  }
};

const fetchVolunteerAppByOppId = async (req, res) => {
  const { id: volunteerOppId } = req.params;
  try {
    const volunteerOpp = await VolunteerOpp.findById(volunteerOppId);
    if (!volunteerOpp) {
      return resFunction(
        res,
        404,
        "Vounteer Opportunity not found",
        null,
        null,
        "Vounteer Opportunity not found"
      );
    }
    const volunteerApp = await VolunteerOpp.findById(volunteerOppId)
      .select("volunteerApplication")
      .populate("volunteerApplication");
    if (!volunteerApp || volunteerApp.volunteerApplication.length === 0) {
      return resFunction(
        res,
        200,
        "Vounteer Application not found",
        [],
        null,
        "Vounteer Application not found"
      );
    }
    resFunction(
      res,
      200,
      "Volunteer Application fetched successfully",
      volunteerApp.volunteerApplication,
      null,
      "Volunteer Application fetched successfully"
    );
  } catch (error) {
    resFunction(
      res,
      500,
      "Volunteer Application couldn't be fetched!",
      null,
      null,
      "Volunteer Application couldn't be fetched!"
    );
  }
};

const deleteVolunteer = async (req, res) => {
  const id = req.params?.id;
  try {
    const volunteer = await VolunteerOpp.findById(id).populate(
      "volunteerApplication"
    );

    if (!volunteer) {
      return resFunction(
        res,
        404,
        "volunteer not found",
        null,
        null,
        "volunteer not found"
      );
    }
    if (volunteer?.volunteerApplication?.length > 0) {
      for (const volunteerApp of volunteer?.volunteerApplication) {
        if (
          volunteerApp.resumeURL &&
          fsa.existsSync(
            volunteerApp.resumeURL.split(
              `${req.protocol}://${req.get("host")}/`
            )[1]
          )
        ) {
          fsa.unlinkSync(
            volunteerApp.resumeURL.split(
              `${req.protocol}://${req.get("host")}/`
            )[1]
          );
        }
        await VolunteerApplication.findByIdAndDelete(volunteerApp._id);
      }
    }

    const deletedVolunteer = await VolunteerOpp.findByIdAndDelete(id);

    logger.info("[volunteer] volunteer deleted successfully", { id });
    resFunction(
      res,
      200,
      "volunteer and its applications deleted successfully",
      null,
      null,
      "volunteer and its applications deleted successfully"
    );
  } catch (err) {
    resFunction(
      res,
      500,
      "volunteer couldn't be deleted",
      null,
      null,
      err.message
    );
  }
};
module.exports = {
  createVolunteerOpp,
  fetchVolunteerOpp,
  fetchVolunteerOppById,
  updateVolunteerOpp,
  fetchVolunteerAppByOppId,
  fetchOpenVolunteerOpp,
  deleteVolunteer,
};
