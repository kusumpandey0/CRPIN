const Joi = require("joi");
const { handleValidation } = require("../utils/validationHandler");
const { default: mongoose } = require("mongoose");

// Schema for creating a research project
const researchProjectCreationSchema = Joi.object({
  title: Joi.string().trim().min(3).max(200).required(),
  html: Joi.string().trim().required(),
  categories: Joi.array().items(Joi.string()).min(1).required().messages({
    "array.base": "Categories must be an array",
    "array.min": "At least one category is required",
  }),
  tags: Joi.array().items(Joi.string()).min(1).required().messages({
    "array.base": "Tags must be an array",
    "array.min": "At least one  is required",
  }),
  authors: Joi.array()
    .items(
      Joi.object({
        teamMembers: Joi.array()
          .items(
            Joi.string().custom((value) => {
              if (!mongoose.Types.ObjectId.isValid(value))
                throw new Error("Invalid ObjectId");
              return value;
            })
          )
          .optional(),
        newMembers: Joi.array()
          .items(
            Joi.object({
              name: Joi.string().trim().min(1).max(100).required(),
            })
          )
          .optional(),
      }).or("teamMembers", "newMembers")
    )
    .optional(),
  fileUrl: Joi.string().uri().optional(),
  published: Joi.string().valid("draft", "pending", "published").optional(),
});

// Schema for updating a research project
const researchProjectUpdateSchema = Joi.object({
  title: Joi.string().trim().min(3).max(200).optional(),
  html: Joi.string().trim().optional(),
  categories: Joi.array().items(Joi.string()).min(1).required().messages({
    "array.base": "Categories must be an array",
    "array.min": "At least one category is required",
  }),
  tags: Joi.array().items(Joi.string()).min(1).required().messages({
    "array.base": "Tags must be an array",
    "array.min": "At least one  is required",
  }),
  authors: Joi.array()
    .items(
      Joi.object({
        teamMembers: Joi.array()
          .items(
            Joi.string().custom((value) => {
              if (!mongoose.Types.ObjectId.isValid(value))
                throw new Error("Invalid ObjectId");
              return value;
            })
          )
          .optional(),
        newMembers: Joi.array()
          .items(
            Joi.object({
              name: Joi.string().trim().min(1).max(100).required(),
            })
          )
          .optional(),
      }).or("teamMembers", "newMembers")
    )
    .optional(),
  fileUrl: Joi.string().uri().optional(),
  published: Joi.string().valid("draft", "pending", "published").optional(),
});

module.exports = {
  validateResearchProjectCreation: handleValidation(
    researchProjectCreationSchema
  ),
  validateResearchProjectUpdate: handleValidation(researchProjectUpdateSchema),
};
