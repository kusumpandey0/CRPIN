const { error } = require("winston");
const Project = require("../models/project.model");
const TeamMember = require("../models/teamMember.model");
const { createCategory } = require("./categories.controller");

const fs = require("fs");
const logger = require("../utils/logger");
const { deleteFiles, ensureDir } = require("../utils/fileUtils");
const path = require("path");
const resFunction = require("../utils/responseHelper");

const createProject = async (req, res) => {
  const {
    title,
    slug = "",
    categories,
    status,
    timeline,
    address,
    budget,
    shortDescription = "",
    fullDescription,
    background,
    beneficiaries,
    methodology,
    impact,
    projectGoals = [],
    projectObjectives = [],
    successMetrics = [],
    projectTeam = { members: [], newMembers: [] }, // Match schema
    relatedResources = [],
    upcomingEvents = [],
    isFeatured = false,
  } = req.body;
  console.log("controller", req.body);
  try {
    logger.debug("[Project] Starting project creation", {
      title,
      body: req.body,
    });
    // Handle categories
    let categoryArray = categories;
    if (typeof categories === "string") {
      categoryArray = categories
        .split(",")
        .map((cat) => cat.trim())
        .filter((cat) => cat);
    }

    let categoryIds;
    try {
      categoryIds = await createCategory(categoryArray);
    } catch (error) {
      logger.warn("[Project] Failed to process categories", {
        error: error.message,
      });
      return resFunction(
        res,
        400,
        "Invalid categories",
        [],
        null,
        error.message
      );
    }

    // Handle file upload
    let imageUrl = null;
    if (req.files && req.files[0]) {
      imageUrl = `${req.protocol}://${req.get("host")}/${req.files[0].path}`;
    }

    // Create project
    const project = new Project({
      title,
      slug,
      categories: categoryIds,
      status,
      timeline,
      address,
      budget,
      imageUrl,
      shortDescription,
      fullDescription,
      background,
      beneficiaries,
      methodology,
      impact,
      projectGoals,
      projectObjectives,
      successMetrics,
      projectTeam,
      relatedResources,
      upcomingEvents,
      isFeatured,
    });

    await project.save();

    logger.info("[Project] Project created successfully", {
      projectId: project._id,
    });
    resFunction(res, 201, "Project created successfully", project);
  } catch (err) {
    console.log(err);
    if (req.files) {
      deleteFiles(req.files);
    }

    logger.error("[Project] Project creation failed", { error: err.message });
    resFunction(res, 500, "Failed to create project", [], null, err.message);
  }
};

const fetchProject = async (req, res) => {
  const limit = req?.query?.limit;
  const page = req?.query?.page;
  const skip = (page - 1) * limit;

  try {
    logger.info("[Project] Fetching projects", { page, limit });

    const totalProjects = await Project.countDocuments();
    const totalPages = Math.ceil(totalProjects / limit);
    const pagination = {
      currentPage: page,
      totalPages,
      totalData: totalProjects,
      limit,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    };

    const project = await Project.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate([
        { path: "projectTeam.members", select: "name designation" },
        { path: "categories", select: "name" },
      ]);
    if (!project || project.length === 0) {
      logger.warn("[Project] No projects found", { page, limit });
      return resFunction(res, 200, "No projects found", []);
    }

    logger.info("[Project] Projects fetched successfully", {
      count: project.length,
    });
    resFunction(res, 200, "Project fetched successfully", project, pagination);
  } catch (err) {
    logger.error("[Project] Failed to fetch projects", { error: err.message });
    resFunction(res, 500, "Failed to fetch project", [], null, err.message);
  }
};

const fetchProjectById = async (req, res) => {
  const { id: projectId } = req.params;

  try {
    logger.info("[Project] Fetching project by ID", { projectId });
    const project = await Project.findOne({ slug: projectId }).populate([
      { path: "projectTeam.members", select: "name designation" },
      { path: "categories", select: "name" },
    ]);

    if (!project) {
      logger.warn("[Project] Project not found", { projectId });
      return resFunction(res, 404, "Project Not found");
    }
    const populatePaths = [];
    if (project.projectTeam?.members?.length) {
      populatePaths.push({
        path: "projectTeam.members",
        select: "name designation",
      });
    }
    if (project.categories?.length) {
      populatePaths.push({ path: "categories", select: "name" });
    }
    logger.info("[Project] Project fetched successfully", { projectId });
    resFunction(res, 200, "Project fetched successfully", project);
  } catch (err) {
    logger.error("[Project] Failed to fetch project by ID", {
      projectId,
      error: err.message,
    });
    resFunction(res, 500, "Error fetching project", [], null, err.message);
  }
};

const fetchFeaturedProject = async (req, res) => {
  const { page, limit } = req.query;

  try {
    logger.info("[Project] Fetching featured projects", { page, limit });

    const skip = (page - 1) * limit;

    const featuredProjects = await Project.find({ isFeatured: true })
      .skip(skip)
      .limit(limit)
      .populate([
        { path: "projectTeam.members", select: "name designation" },
        { path: "categories", select: "name" },
      ]);

    if (!featuredProjects || featuredProjects.length === 0) {
      logger.warn("[Project] No featured projects found", { page, limit });
      return resFunction(res, 200, "No featured projects found");
    }

    const totalFeaturedProjects = await Project.countDocuments({
      isFeatured: true,
    });

    const totalPages = Math.ceil(totalFeaturedProjects / limit);

    const pagination = {
      currentPage: page,
      totalPages,
      totalData: totalFeaturedProjects,
      limit,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    };

    logger.info("[Project] Featured projects fetched successfully", {
      count: featuredProjects.length,
    });
    resFunction(
      res,
      200,
      "Featured projects fetched successfully",
      featuredProjects,
      pagination
    );
  } catch (err) {
    logger.error("[Project] Failed to fetch featured projects", {
      error: err.message,
    });
    resFunction(
      res,
      500,
      "Error fetching featured projects",
      [],
      null,
      err.message
    );
  }
};

const updateProject = async (req, res) => {
  let oldImagePath;
  let backupImagePath;

  try {
    const { id: projectId } = req.params;
    let data = req.body;

    logger.info("[Project] Starting project update", { projectId });

    const existingProject = await Project.findOne({ slug: projectId });

    if (!existingProject) {
      deleteFiles(req.files);
      logger.warn("[Project] Project not found for update", { projectId });
      return resFunction(res, 404, "Project not found");
    }

    if (data.categories) {
      const categoryIds = await createCategory(data.categories);
      data.categories = categoryIds;
      logger.info("[Project] Updated categories", { projectId, categoryIds });
    }

    if (req.files[0]?.path) {
      if (
        existingProject.imageUrl &&
        fs.existsSync(
          existingProject.imageUrl.split(
            `${req.protocol}://${req.get("host")}/`
          )[1]
        )
      ) {
        ensureDir("uploads/copiedImage");
        backupImagePath = path.join(
          "uploads/copiedImage",
          `backup_${path.basename(existingProject.imageUrl)}`
        );

        oldImagePath = existingProject.imageUrl.split(
          `${req.protocol}://${req.get("host")}/`
        )[1];
        fs.renameSync(
          existingProject.imageUrl.split(
            `${req.protocol}://${req.get("host")}/`
          )[1],
          backupImagePath
        );
        logger.info("[Project] Deleted old image", {
          projectId,
          imageUrl: existingProject.imageUrl,
        });
      }

      data = {
        ...data,
        imageUrl: `${req.protocol}://${req.get("host")}/${req.files[0].path}`,
      };
      logger.info("[Project] Updated image", {
        projectId,
        newImageUrl: `${req.protocol}://${req.get("host")}/${
          req.files[0].path
        }`,
      });
    }

    const updatedProject = await Project.findOneAndUpdate(
      { slug: projectId },
      { $set: data },
      {
        new: true,
        runValidators: true,
      }
    );

    logger.info("[Project] Project updated successfully", { projectId });
    if (fs.existsSync(backupImagePath)) {
      fs.unlinkSync(backupImagePath);
    }
    return resFunction(
      res,
      200,
      "Project updated successfully",
      updatedProject
    );
  } catch (error) {
    deleteFiles(req.files);
    if (fs.existsSync(backupImagePath)) {
      fs.renameSync(backupImagePath, oldImagePath);
    }
    logger.error("[Project] Failed to update project", {
      projectId: req.params.id,
      error: error.message,
    });
    return resFunction(
      res,
      500,
      "Server error while updating project",
      error.message
    );
  }
};
const deleteProjectById = async (req, res) => {
  const { id: projectId } = req.params;
  let backupImagePath;
  try {
    logger.info("[Project] Fetching project by ID", { projectId });
    const existingProject = await Project.findOne({ slug: projectId });
    if (!existingProject) {
      logger.warn("[Project] Project not found", { projectId });
      return resFunction(res, 200, "Project Not found", []);
    }
    if (
      existingProject.imageUrl &&
      fs.existsSync(
        existingProject.imageUrl.split(
          `${req.protocol}://${req.get("host")}/`
        )[1]
      )
    ) {
      ensureDir("uploads/copiedImage");
      backupImagePath = path.join(
        "uploads/copiedImage",
        `backup_${path.basename(existingProject.imageUrl)}`
      );

      oldImagePath = existingProject.imageUrl.split(
        `${req.protocol}://${req.get("host")}/`
      )[1];
      fs.renameSync(
        existingProject.imageUrl.split(
          `${req.protocol}://${req.get("host")}/`
        )[1],
        backupImagePath
      );
      logger.info("[Project] Deleted image", {
        projectId,
        imageUrl: existingProject.imageUrl,
      });
    }
    const project = await Project.findOneAndDelete({ slug: projectId });
    logger.info("[Project] Project deleted successfully", { projectId });
    if (fs.existsSync(backupImagePath)) {
      fs.unlinkSync(backupImagePath);
    }
    resFunction(res, 200, "Project deleted successfully", project);
  } catch (err) {
    if (fs.existsSync(backupImagePath)) {
      fs.renameSync(backupImagePath, oldImagePath);
    }
    logger.error("[Project] Failed to delete project by ID", {
      projectId,
      error: err.message,
    });
    resFunction(res, 500, "Error deleting project", [], null, err.message);
  }
};

module.exports = {
  createProject,
  fetchProject,
  fetchProjectById,
  fetchFeaturedProject,
  updateProject,
  deleteProjectById,
};
