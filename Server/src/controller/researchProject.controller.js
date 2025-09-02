const { saveBase64Image } = require("../middleware/base64multer");
const ResearchProject = require("../models/researchProject.model");
const { tagsAdd } = require("./tags.controller");
const logger = require("../utils/logger");
const fs = require("fs");
const TeamMember = require("../models/teamMember.model");
const { createCategory } = require("./categories.controller");

const createResearchProject = async (req, res) => {
  try {
    const {
      html: prevHtmlContent,
      title,
      tags,
      categories,
      published,
      authors,
    } = req.body;
    let newHtml;
    const embeddedImages = [];

    logger.info("[Research Project] Starting research project creation", {
      title,
    });

    if (authors) {
      for (const member of authors) {
        const teamMember = await TeamMember.findById(member.teamMembers);
        if (!teamMember) {
          logger.warn("[Research Project] Team member not found", {
            teamMemberId: member.teamMembers,
          });
          return res.status(404).json({
            message: `Team member with id ${member.teamMembers} not found`,
          });
        }
      }
    }

    // Handle HTML and image processing
    if (prevHtmlContent) {
      const htmlContent = prevHtmlContent.replace(/\\"/g, '"');
      const imgSrcMatches = [
        ...htmlContent.matchAll(
          /<img[^>]+src=['"]([^'"]*)['"][^>]*alt=['"]([^'"]*)['"]/gi
        ),
      ];

      newHtml = htmlContent;
      if (imgSrcMatches.length) {
        logger.info("[Research Project] Processing embedded images", {
          imageCount: imgSrcMatches.length,
        });
        imgSrcMatches.forEach((match) => {
          const base64String = match[1];
          const altText = match[2] || "";
          const { url } = saveBase64Image(base64String, "ResearchProject");
          embeddedImages.push({
            url: url,
            alt: altText,
            caption: altText,
          });
          newHtml = newHtml.replace(base64String, url);
        });
      }
    }

    const categoryIds = categories?.length
      ? await createCategory(categories)
      : [];

    const tagIds = tags?.length ? await tagsAdd(tags) : [];

    // Save to ResearchProject model
    const newProject = new ResearchProject({
      title: title || "Untitled",
      content: newHtml,
      embeddedImages,
      tags: tagIds,
      categories: categoryIds,
      authors,
      fileUrl: req.files[0]?.path,
      published: published || "draft",
    });

    const savedProject = await newProject.save();
    logger.info("[Research Project] Research project created successfully", {
      projectId: savedProject._id,
    });
    res.status(201).json({
      message: "Project created successfully",
      html: newHtml,
      project: savedProject,
    });
  } catch (error) {
    logger.error("[Research Project] Research project creation failed", {
      error: error.message,
    });
    res.status(500).json({
      error: "Failed to process content",
      message: error.message,
    });
  }
};

const fetchResearchProject = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 2;
  const skip = (page - 1) * limit;

  try {
    logger.info("[Research Project] Fetching research projects", {
      page,
      limit,
    });

    const totalProjects = await ResearchProject.countDocuments();
    const totalPages = Math.ceil(totalProjects / limit);

    const project = await ResearchProject.find()
      .populate([
        {
          path: "authors.teamMembers",
          select: "name",
        },
        {
          path: "tags",
          select: "name",
        },
        {
          path: "categories",
          select: "name",
        },
      ])
      .skip(skip)
      .limit(limit)
      .exec();

    if (!project || project.length === 0) {
      logger.warn("[Research Project] No research projects found", {
        page,
        limit,
      });
      return res.status(404).json({ message: "No research project found" });
    }

    logger.info("[Research Project] Research projects fetched successfully", {
      count: project.length,
    });
    res.status(200).json({
      message: "Research project fetched successfully",
      data: {
        project,
        pagination: {
          currentPage: page,
          totalPages,
          totalProjects,
          limit,
          hasNext: page < totalPages,
          hasPrevious: page > 1,
        },
      },
    });
  } catch (err) {
    logger.error("[Research Project] Failed to fetch research projects", {
      error: err.message,
    });
    res
      .status(500)
      .json({ message: "Error fetching research Project", error: err.message });
  }
};

const fetchResearchProjectById = async (req, res) => {
  try {
    const id = req.params.id;
    logger.info("[Research Project] Fetching research project by ID", { id });

    const projectFromId = await ResearchProject.findById(id).populate([
      {
        path: "author",
        select: "username email",
      },
      {
        path: "tags",
        select: "name",
      },
      {
        path: "categories",
        select: "name",
      },
    ]);

    if (!projectFromId) {
      logger.warn("[Research Project] Research project not found", { id });
      return res
        .status(404)
        .json({ message: "Research Project with this id doesn't exist" });
    }

    logger.info("[Research Project] Research project fetched successfully", {
      id,
    });
    return res.status(200).json({
      message: "Research Project fetched from Research Project id",
      ResearchProject: projectFromId,
    });
  } catch (error) {
    logger.error("[Research Project] Failed to fetch research project by ID", {
      id: req.params.id,
      error: error.message,
    });
    res
      .status(500)
      .json({ message: "Research Project couldn't be fetched from id!" });
  }
};

const updateResearchProject = async (req, res) => {
  try {
    const id = req.params.id;
    logger.info("[Research Project] Starting research project update", { id });

    let updateData = {};
    const existingProject = await ResearchProject.findById(id);
    if (!existingProject) {
      logger.warn("[Research Project] Research project not found for update", {
        id,
      });
      return res.status(404).json({ error: "Project not found" });
    }

    if (existingProject.embeddedImages.length > 0) {
      existingProject.embeddedImages.forEach((image) => {
        if (fs.existsSync(image.url)) {
          fs.unlinkSync(image.url);
          logger.info("[Research Project] Deleted old embedded image", {
            id,
            imageUrl: image.url,
          });
        }
      });
    }

    if (existingProject.fileUrl) {
      if (fs.existsSync(existingProject.fileUrl)) {
        fs.unlinkSync(existingProject.fileUrl);
        logger.info("[Research Project] Deleted old file", {
          id,
          fileUrl: existingProject.fileUrl,
        });
      }
      existingProject.fileUrl = "";
    }

    const {
      html: prevHtmlContent,
      title,
      tags,
      categories,
      published,
      authors,
    } = req.body;
    const userId = req.user?.id;

    if (authors) {
      for (const member of authors) {
        const teamMember = await TeamMember.findById(member.teamMembers);
        if (!teamMember) {
          logger.warn("[Research Project] Team member not found for update", {
            teamMemberId: member.teamMembers,
          });
          return res.status(404).json({
            message: `Team member with id ${member.teamMembers} not found`,
          });
        }
      }
    }

    // Handle HTML and image processing
    if (prevHtmlContent) {
      const htmlContent = prevHtmlContent.replace(/\\"/g, '"');
      const imgSrcMatches = [
        ...htmlContent.matchAll(
          /<img[^>]+src=['"]([^'"]*)['"][^>]*alt=['"]([^'"]*)['"]/gi
        ),
      ];
      let updatedHtml = htmlContent;
      const embeddedImages = [];

      if (imgSrcMatches.length) {
        logger.info(
          "[Research Project] Processing embedded images for update",
          { id, imageCount: imgSrcMatches.length }
        );
        imgSrcMatches.forEach((match) => {
          const base64String = match[1];
          const altText = match[2] || "";
          const { url } = saveBase64Image(base64String, "ResearchProject");

          embeddedImages.push({
            url: url,
            alt: altText,
            caption: altText,
          });
          updatedHtml = updatedHtml.replace(base64String, url);
        });
      }
      updateData.content = updatedHtml;
      updateData.embeddedImages = embeddedImages;
    } else {
      updateData.embeddedImages = existingProject.embeddedImages;
    }

    // Update optional fields
    if (title) updateData.title = title;
    if (published) updateData.published = published;

    // Handle tags
    const categoryIds = category?.length
      ? await createCategory(categories)
      : [];
    updateData.categories = categoryIds;

    const tagIds = tags?.length ? await tagsAdd(tags) : [];
    updateData.tags = tagIds;

    updateData.authors = authors;
    updateData.fileUrl = req.files[0]?.path || "";

    // Update database
    const updatedProject = await ResearchProject.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    );

    if (!updatedProject) {
      logger.warn(
        "[Research Project] Research project not found during update",
        { id }
      );
      return res.status(404).json({ error: "Project not found" });
    }

    logger.info("[Research Project] Research project updated successfully", {
      id,
    });
    res.status(200).json({
      message: "Project updated successfully",
      project: updatedProject,
    });
  } catch (error) {
    logger.error("[Research Project] Research project update failed", {
      id: req.params.id,
      error: error.message,
    });
    res.status(500).json({
      error: "Failed to process content",
      message: error.message,
    });
  }
};

module.exports = {
  createResearchProject,
  fetchResearchProject,
  fetchResearchProjectById,
  updateResearchProject,
};
