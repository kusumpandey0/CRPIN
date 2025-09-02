const Joi = require("joi");
const { handleValidation } = require("../utils/validationHandler");

// Joi schema for volunteer opportunity creation validation
const volunteerOppCreationSchema = Joi.object({
  title: Joi.string().trim().min(3).required().messages({
    "string.base": "Title must be a string",
    "string.min": "Title must be at least 3 characters long",
    "any.required": "Title is required",
  }),
  categories: Joi.string()
    .min(1)
    .required()
    .messages({
      "array.base": "Categories must be string",
      "array.min": "At least one category is required",
      "any.required": "Categories are required",
    }),
  timeCommitment: Joi.string().trim().required().messages({
    "string.base": "Time commitment must be a string",
    "any.required": "Time commitment is required",
  }),
  duration: Joi.string().trim().required().messages({
    "string.base": "Duration must be a string",
    "any.required": "Duration is required",
  }),
  description: Joi.string().trim().min(10).required().messages({
    "string.base": "Description must be a string",
    "string.min": "Description must be at least 10 characters long",
    "any.required": "Description is required",
  }),
  address: Joi.string().trim().min(3).required().messages({
    "string.base": "Address must be a string",
    "string.min": "Address must be at least 3 characters long",
    "any.required": "Address is required",
  }),
  deadline: Joi.date().iso().required().messages({
    "date.base": "Deadline must be a valid date",
    "date.iso": "Deadline must be in ISO format",
    "any.required": "Deadline is required",
  }),
  isUrgent: Joi.boolean().optional().messages({
    "boolean.base": "isUrgent must be a boolean",
  }),
  benefits: Joi.array()
    .items(Joi.string().trim().allow(""))
    .messages({
      "array.base": "Benefits must be an array",
      "array.min": "At least one benefit is required",
      "any.required": "Benefits are required",
      "string.base": "Each benefit must be a string",
    }),
  responsibilities: Joi.array()
    .items(Joi.string().trim().allow(""))
    .messages({
      "array.base": "Responsibilities must be an array",
      "array.min": "At least one responsibility is required",
      "any.required": "Responsibilities are required",
      "string.base": "Each responsibility must be a string",
    }),
  requirements: Joi.array()
    .items(Joi.string().trim().allow(""))
    .messages({
      "array.base": "Requirements must be an array",
      "array.min": "At least one requirement is required",
      "any.required": "Requirements are required",
      "string.base": "Each requirement must be a string",
      "string.min": "Each requirement must be at least 1 character long",
    }),
  status: Joi.string()
    .valid("open", "closed")
    .default("open")
    .messages({
      "string.base": "Status must be a string",
      "any.only": "Status must be one of 'open' or 'closed'",
    }),

});

// Joi schema for volunteer opportunity update validation
const volunteerOppUpdateSchema = Joi.object({
  title: Joi.string().trim().min(3).optional().messages({
    "string.base": "Title must be a string",
    "string.min": "Title must be at least 3 characters long",
  }),
  categories: Joi.string()
    .min(1)
    .required()
    .messages({
      "array.base": "Categories must be string",
      "array.min": "At least one category is required",
      "any.required": "Categories are required",
    }),
  timeCommitment: Joi.string().trim().optional().messages({
    "string.base": "Time commitment must be a string",
  }),
  duration: Joi.string().trim().optional().messages({
    "string.base": "Duration must be a string",
  }),
  description: Joi.string().trim().min(10).optional().messages({
    "string.base": "Description must be a string",
    "string.min": "Description must be at least 10 characters long",
  }),
  address: Joi.string().trim().min(3).optional().messages({
    "string.base": "Address must be a string",
    "string.min": "Address must be at least 3 characters long",
  }),
  deadline: Joi.date().iso().optional().messages({
    "date.base": "Deadline must be a valid date",
    "date.iso": "Deadline must be in ISO format",
  }),

  isUrgent: Joi.boolean().optional().messages({
    "boolean.base": "isUrgent must be a boolean",
  }),
   benefits: Joi.array()
    .items(Joi.string().trim().allow(""))
    .messages({
      "array.base": "Benefits must be an array",
      "array.min": "At least one benefit is required",
      "any.required": "Benefits are required",
      "string.base": "Each benefit must be a string",
    }),
  responsibilities: Joi.array()
    .items(Joi.string().trim().allow(""))
    .messages({
      "array.base": "Responsibilities must be an array",
      "array.min": "At least one responsibility is required",
      "any.required": "Responsibilities are required",
      "string.base": "Each responsibility must be a string",
    }),
  requirements: Joi.array()
    .items(Joi.string().trim().allow(""))
    .messages({
      "array.base": "Requirements must be an array",
      "array.min": "At least one requirement is required",
      "any.required": "Requirements are required",
      "string.base": "Each requirement must be a string",
      "string.min": "Each requirement must be at least 1 character long",
    }),
  status: Joi.string()
    .valid("open", "closed")
    .default("open")
    .messages({
      "string.base": "Status must be a string",
      "any.only": "Status must be one of 'open' or 'closed'",
    }),
    imageUrl:Joi.string().messages({"string.base":"imageUrl must be a string"})

});

module.exports = {
  validateVolunteerOppCreation: handleValidation(volunteerOppCreationSchema),
  validateVolunteerOppUpdate: handleValidation(volunteerOppUpdateSchema),
};