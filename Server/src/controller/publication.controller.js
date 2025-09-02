const { saveBase64Image } = require("../middleware/base64multer");
const Publication = require("../models/publication.model");
const { deleteFiles } = require("../utils/fileUtils");
const fs = require("fs");
const logger = require("../utils/logger"); // Adjust path to your logger utility
const { createCategory } = require("./categories.controller");
const { tagsAdd } = require("./tags.controller");
const resFunction = require("../utils/responseHelper");


//create publication 
const createPublication = async (req, res) => {
  try {
   
    logger.info("[Publication] Starting publication creation", );
    const data={
      ...req.body,
      authors:req.body?.authors? req.body.authors.split(","):null,
      categories: req.body?.categories ? [req.body?.categories] : null,
      keywords:req.body?.keywords? req.body.keywords.split(","):null
    }

    // Process categories
    const categoryIds = data.categories?.length
      ? await createCategory(data.categories)
      : [];

    // Process tags
    const tagIds = data.tags?.length ? await tagsAdd(data.tags) : [];
    // Create new publication
    const newPublication = new Publication({
      ...data,
      categories: categoryIds,
      tags: tagIds,
    });

    const savedPublication = await newPublication.save();
    logger.info("[Publication] Publication created successfully", {
      publicationId: savedPublication._id,
    });
    resFunction(res, 201, "Publication created successfully", savedPublication,null,null);

    
  } catch (error) {
    deleteFiles(req.files);
    logger.error("[Publication] Publication creation failed", {
      error: error.message,
    });
    resFunction(res,500,"Failed to create publication",null,null,error.message)

  }
};


//fetching publication data 
const fetchPublication = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 2;
    const skip = (page - 1) * limit;

    logger.info("[Publication] Fetching publications", { page, limit });

    const totalPublications = await Publication.countDocuments();
    const totalPages = Math.ceil(totalPublications / limit);
    const pagination={
      currentPage: page,
      totalPages,
      totalData: totalPublications,
      limit,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    }
    const publications = await Publication.find()
      .populate([
        {
          path: "tags",
          select: "name",
        },
        {
          path: "categories",
          select: "name",
        },
      ])
      .sort({ publishDate: -1 })
      .skip(skip)
      .limit(limit)
      .exec();

    if (!publications.length && page === 1) {
      logger.warn("[Publication] No publications found", { page, limit });
      return resFunction(res, 200, "No publications found",[],null,null);
    }

    logger.info("[Publication] Publications fetched successfully", {
      count: publications.length,
      page,
    });
    resFunction(res, 200, "Publications fetched successfully",publications,pagination,null);
    
  } catch (err) {
    logger.error("[Publication] Failed to fetch publications", {
      error: err.message,
    });
    resFunction(res,500,"Error fetching publications",null,null,err.message)
  }
};


//for fetching publication by id
const fetchPublicationById = async (req, res) => {
  try {
    const id = req.params.id;
    logger.info("[Publication] Fetching publication by ID", { id });

    const publicationFromId = await Publication.findById(id).populate([
      {
        path: "tags",
        select: "name",
      },
      {
        path: "categories",
        select: "name",
      },
    ]);

    if (!publicationFromId) {
      logger.warn("[Publication] Publication not found", { id });
      return res
        .status(404)
        .json({ message: "Publication with this id doesn't exist" });
    }

    logger.info("[Publication] Publication fetched successfully", { id });
    return resFunction(res,200,"Publication fetched from Publication id",publicationFromId,null,"Publication fetched from Publication id");
    
  } catch (error) {
    logger.error("[Publication] Failed to fetch publication by ID", {
      id: req.params.id,
      error: error.message,
    });

    resFunction(res,500,"Error fetching publication",null,null,error.message)
  }
};


//update publication
const updatePublication = async (req, res) => {
  const { id: publicationId } = req.params;
 

  logger.info("[Publication] Starting publication update", { publicationId });

  try {
    // Check if publication exists
    const publication = await Publication.findById(publicationId);
    if(!publication){
      logger.warn("[Publication] Publication not found", { publicationId });
      return resFunction(res,404,"Publication not found",null,null,"Publication not found");
    }
    const data = {
       
      ...req.body,
      authors: req.body?.authors ? req.body.authors.split(",") : null,
      categories: req.body?.categories ? req.body.authors.split(",") : null,
      keywords:req.body?.keywords? req.body.keywords.split(","):null
    };

    const updateData = {...data};
    // Handle categories
    const categoryIds =
      data.categories?.length && (await createCategory(data.categories));
    updateData.categories = categoryIds;

    // Handle tags (tagss in the schema)
    const tagIds = data.tags?.length && (await tagsAdd(data.tags));
    updateData.tags = tagIds;

    console.log(updateData);
    // Update publication
    const updatedPublication = await Publication.findByIdAndUpdate(
      publicationId,
      updateData,
      { new: true, runValidators: true }
    );
    // Delete old PDF file if it exists

    logger.info("[Publication] Publication updated successfully", {
      publicationId,
    });
    resFunction(res,200,"Publication updated successfully",updatedPublication,null,"Publication updated successfully");
   
  } catch (err) {
    console.log(err);
    logger.error("[Publication] Failed to update publication", {
      publicationId,
      error: err.message,
    });
    resFunction(res,500,"Error updating publication",null,null,err.message)
    
  }
};

const deletePublication=async(req,res)=>{
  try {
    const id=req.params.id;
    console.log(id)
    const publication=await Publication.findByIdAndDelete(id);
    resFunction(res,200,"Publication deleted successfully",publication,null,"Publication deleted successfully");
  } catch (error) {
    resFunction(res,500,"Error deleting publication",null,null,error.message)
  }
}

module.exports = {
  createPublication,
  fetchPublication,
  updatePublication,
  fetchPublicationById,
  deletePublication
};
