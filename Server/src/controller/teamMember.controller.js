// for adding team members
const Category = require("../models/categories.model");
const TeamMember = require("../models/teamMember.model");
const { deleteFiles } = require("../utils/fileUtils");
const fs = require("fs").promises;
const logger = require("../utils/logger");
const resFunction = require("../utils/responseHelper");
const { createCategory } = require("./categories.controller");

const createTeamMember = async (req, res) => {
  const expertise = req.body.expertise ? JSON.parse(req.body.expertise) : [];
  const educations = req.body.education ? JSON.parse(req.body.education) : [];
  const publications = req.body.publications
    ? JSON.parse(req.body.publications)
    : [];
  const projects = req.body.projects ? JSON.parse(req.body.projects) : [];
  try {
    const data = {
      name: req.body.name,
      role: req.body.role,
      location: req.body.location,
      email: req.body.email,
      contactNumber: req.body.phone,
      twitterUrl: req.body.twitter,
      linkedInUrl: req.body.linkedin,
      fullBio: req.body.fullBio,
      shortBio: req.body.shortBio,
      expertise,
      educations,
      publications,
      projects,
      categories: Array.isArray(req.body.category)
        ? req.body.category
        : [req.body.category],
    };

    const photoPath = req?.files[0]?.path ?? null;

    logger.info("[Team Member] Starting team member creation", { data });
    const categoryIds = data.categories?.length
      ? await createCategory(data.categories)
      : [];
    const dataWithImage = { ...data, categories: categoryIds };
    if (photoPath) {
      const photoUrl = `${req.protocol}://${req.get("host")}/${photoPath}`;
      dataWithImage.photoUrl = photoUrl;
    }
    const teamMember = new TeamMember(dataWithImage);
    const savedMember = await teamMember.save();
    logger.info("[Team Member] Team member successfully created", {
      memberId: savedMember._id,
    });
    resFunction(
      res,
      201,
      "team member created successfully",
      teamMember,
      null,
      null
    );
  } catch (err) {
    req.files?.length && deleteFiles(req.files);
    logger.error("[Team Member] Team member creation failed", {
      error: err.message,
    });
    resFunction(
      res,
      500,
      "team member creation failed",
      null,
      null,
      err.message
    );
  }
};

// for fetching team members
async function fetchTeamMembers(req, res) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const categories = req.query.categoryFilter || "all";

    logger.info("[Team Member] Fetching team members", { page, limit });
    let query = {};
    if (categories !== "all") {
      // Find the category by name to get its _id
      const category = await Category.findOne({ name: categories }).lean();
      if (!category) {
        logger.warn("[Team Member] Category not found", { categories });
        return resFunction(
          res,
          200,
          `No team members found for category '${categories}'`,
          [],
          {
            totalData: 0,
            totalPages: 0,
            currentPage: page,
            limit,
            hasNext: false,
            hasPrevious: false,
          },
          null
        );
      }
      query = { categories: category._id };
    }
    const totalTeamMembers = await TeamMember.countDocuments(query);
    console.log("num", totalTeamMembers);
    const totalPages = Math.ceil(totalTeamMembers / limit);
    const pagination = {
      totalData: totalTeamMembers,
      totalPages,
      currentPage: page,
      limit,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    };

    if (totalPages > 0 && page > totalPages) {
      return resFunction(
        res,
        404,
        "No teamMember found for requested page",
        [],
        pagination,
        null
      );
    }

    const teamMembers = await TeamMember.find(query)
      .populate({ path: "categories", select: "name" })
      .skip(skip)
      .limit(limit)
      .lean();
    if (teamMembers.length === 0) {
      return resFunction(res, 200, "No teamMember found", [], pagination, null);
    }

    logger.info("[Team Member] Team members fetched successfully", {
      count: teamMembers.length,
    });
    resFunction(
      res,
      200,
      "Team members fetched successfully",
      teamMembers,
      pagination,
      null
    );
  } catch (error) {
    logger.error("[Team Member] Team members couldn't be fetched", {
      error: error.message,
    });
    resFunction(
      res,
      500,
      "Unable to fetch Teammembers",
      null,
      null,
      error.message
    );
  }
}

// for fetching single team members by id
async function fetchSingleTeamMember(req, res) {
  const id = req.params.id;
  try {
    logger.info("[Team Member] Fetching single team member", { id });
    const teamMember = await TeamMember.findById(id)
      .populate({ path: "categories", select: "name" })
      .lean();

    if (!teamMember) {
      logger.warn("[Team Member] Team member with this id not found", { id });
      return res.status(404).json({
        success: false,
        message: "Team member with this id not found",
      });
    }

    logger.info("[Team Member] Team member fetched successfully", { id });
    return resFunction(
      res,
      200,
      "Team member fetched successfully",
      teamMember,
      null,
      null
    );
  } catch (error) {
    logger.error("[Team Member] Error fetching team member", {
      id,
      error: error.message,
    });
    return res.status(500).json({
      success: false,
      message: "Error fetching team member",
      error: error.message,
    });
  }
}

// for deleting team members
const deleteTeamMember = async (req, res) => {
  const id = req.params.id;
  try {
    logger.info("[Team Member] Attempting to delete team member", { id });
    const teamMember = await TeamMember.findByIdAndDelete(id);
    if (!teamMember) {
      logger.warn("[Team Member] Team member not found for deletion", { id });
      return resFunction(
        res,
        404,
        "Team member not found for deletion",
        null,
        null,
        null
      );
    }
    if (teamMember.photoUrl) {
      try {
        await fs.unlink(
          teamMember.photoUrl.split(
            req.protocol + "://" + req.get("host") + "/"
          )[1]
        );
      } catch (err) {
        logger.error("[Team Member] Failed to delete team member", {
          id,
          error: err.message,
        });
        return resFunction(
          res,
          500,
          "Failed to delete team member",
          null,
          null,
          err.message
        );
      }
    }

    logger.info("[Team Member] Team member deleted successfully", { id });
    resFunction(res, 200, "Team member deleted successfully", null, null, null);
  } catch (err) {
    logger.error("[Team Member] Failed to delete team member", {
      id,
      error: err.message,
    });
    resFunction(
      res,
      500,
      "Failed to delete team member",
      null,
      null,
      err.message
    );
  }
};

// for updating team members
async function updateTeamMember(req, res) {
  const { id } = req.params;
  const expertise = req.body.expertise ? JSON.parse(req.body.expertise) : [];
  const educations = req.body.education ? JSON.parse(req.body.education) : [];
  const publications = req.body.publications
    ? JSON.parse(req.body.publications)
    : [];
  const projects = req.body.projects ? JSON.parse(req.body.projects) : [];
  const updateData = {
    name: req.body.name,
    role: req.body.role,
    location: req.body.location,
    email: req.body.email,
    contactNumber: req.body.phone,
    twitterUrl: req.body.twitter,
    linkedInUrl: req.body.linkedin,
    fullBio: req.body.fullBio,
    shortBio: req.body.shortBio,
    expertise,
    educations,
    publications,
    projects,
    categories: Array.isArray(req.body.category)
      ? req.body.category
      : [req.body.category],
  };

  try {
    const categoryIds = updateData.categories?.length
      ? await createCategory(updateData.categories)
      : [];

    updateData.categories = categoryIds;

    logger.info("[Team Member] Starting team member update", { id });
    // Find the existing team member
    const teamMember = await TeamMember.findById(id);
    if (!teamMember) {
      // Clean up new file if uploaded
      if (req.files[0]?.path) {
        await fs.unlink(
          teamMember.photoUrl.split(
            req.protocol + "://" + req.get("host") + "/"
          )[1]
        );
        logger.warn(
          "[Team Member] Cleaned up uploaded file due to member not found",
          { id }
        );
      }
      logger.warn("[Team Member] Team member not found for update", { id });
      return resFunction(
        res,
        404,
        "Team member not found ",
        null,
        null,
        "Team member not found "
      );
    }

    // Prepare update data
    let newImagePath = null;

    // Handle file upload
    if (req.files[0]?.path) {
      newImagePath = req.files[0].path;
      logger.info("[Team Member] Processing new image upload", {
        id,
        newImagePath,
      });

      // Delete old file if it exists
      if (teamMember.photoUrl) {
        try {
          await fs.unlink(
            teamMember.photoUrl.split(
              req.protocol + "://" + req.get("host") + "/"
            )[1]
          );
          logger.info("[Team Member] Deleted old image file", {
            id,
            teamMember: teamMember.photoUrl,
          });
        } catch (err) {
          if (err.code !== "ENOENT") {
            // If old file deletion fails (not just missing), clean up new file and abort
            if (newImagePath) await fs.unlink(newImagePath);
            logger.error("[Team Member] Failed to delete old image", {
              id,
              error: err.message,
            });
            throw err;
          }
          logger.warn(
            "[Team Member] Old image file not found, skipping deletion",
            { id }
          );
        }
      }
    }

    if (newImagePath) {
      const photoUrl = `${req.protocol}://${req.get("host")}/${newImagePath}`;
      updateData.photoUrl = photoUrl;
    }

    // Perform the update
    const updatedTeamMember = await TeamMember.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    ).populate({ path: "categories", select: "name" });

    if (!updatedTeamMember) {
      // If update fails, clean up new file
      if (newImagePath) await fs.unlink(newImagePath);
      logger.warn("[Team Member] Team member not found during update", { id });
      return resFunction(
        res,
        404,
        "Team member not found during update",
        null,
        null,
        "Team member not found during update"
      );
    }

    logger.info("[Team Member] Team member updated successfully", { id });
    return resFunction(
      res,
      200,
      "Team member updated successfully",
      updatedTeamMember,
      null,
      null
    );
  } catch (error) {
    // Clean up new file if update fails
    if (req.files[0]?.path) {
      try {
        await fs.unlink(req.files[0].path);
        logger.info("[Team Member] Cleaned up new file due to update error", {
          id,
          path: req.files[0].path,
        });
      } catch (unlinkErr) {
        logger.error("[Team Member] Error deleting new file", {
          id,
          error: unlinkErr.message,
        });
      }
    }

    logger.error("[Team Member] Error updating team member", {
      id,
      error: error.message,
    });
    return resFunction(
      res,
      500,
      "Error updating team member",
      null,
      null,
      error.message
    );
  }
}

module.exports = {
  createTeamMember,
  fetchTeamMembers,
  fetchSingleTeamMember,
  updateTeamMember,
  deleteTeamMember,
};
