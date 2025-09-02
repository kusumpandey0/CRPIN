const Joi = require("joi");
const { handleValidation } = require("../utils/validationHandler");

const JobType = {
  fullTime: "fullTime",
  partTime: "partTime",
  contract: "contract",
  volunteer: "volunteer",
  internship: "internship",
};

const Status = {
  open: "open",
  closed: "closed",
};

const jobCreationSchema = Joi.object({
  title: Joi.string().trim().min(1).max(100).required().messages({
    "string.base": "Job title must be a string",
    "string.empty": "Job title cannot be empty",
    "string.min": "Job title must be at least 1 character long",
    "string.max": "Job title cannot exceed 100 characters",
    "any.required": "Job title is required",
  }),
  department: Joi.string().trim().min(1).max(50).required().messages({
    "string.base": "Department must be a string",
    "string.empty": "Department cannot be empty",
    "string.min": "Department must be at least 1 character long",
    "string.max": "Department cannot exceed 50 characters",
    "any.required": "Department is required",
  }),
  description: Joi.string().trim().max(5000).allow("").optional().messages({
    "string.base": "Description must be a string",
    "string.max": "Description cannot exceed 5000 characters",
  }),
  email: Joi.string().trim().email().min(1).max(100).required().messages({
    "string.email": "Email must be a valid email address",
    "string.empty": "Email cannot be empty",
    "string.min": "Email must be at least 1 character long",
    "string.max": "Email cannot exceed 100 characters",
    "any.required": "Email is required",
  }),
  phone: Joi.string()
    .trim()
    .min(10)
    .max(10)
    .pattern(/^\d{10}$/)
    .required()
    .messages({
      "string.base": "Phone number must be a string",
      "string.empty": "Phone number cannot be empty",
      "string.min": "Phone number must be exactly 10 digits",
      "string.max": "Phone number must be exactly 10 digits",
      "string.pattern.base": "Phone number must contain exactly 10 digits",
      "any.required": "Phone number is required",
    }),
  benefits: Joi.array()
    .min(1)
    .items(Joi.string().trim().min(1).max(200).required())
    .required()
    .messages({
      "array.base": "Benefits must be a list of strings",
      "array.min": "At least one benefit is required",
      "string.base": "Each benefit must be a string",
      "string.empty": "Benefits cannot include empty entries",
      "string.min": "Each benefit must be at least 1 character long",
      "string.max": "Each benefit cannot exceed 200 characters",
      "any.required": "Benefits are required",
    }),
  responsibilities: Joi.array()
    .min(1)
    .items(Joi.string().trim().min(1).max(200).required())
    .required()
    .messages({
      "array.base": "Responsibilities must be a list of strings",
      "array.min": "At least one responsibility is required",
      "string.base": "Each responsibility must be a string",
      "string.empty": "Responsibilities cannot include empty entries",
      "string.min": "Each responsibility must be at least 1 character long",
      "string.max": "Each responsibility cannot exceed 200 characters",
      "any.required": "Responsibilities are required",
    }),
  isUrgent: Joi.boolean().optional().messages({
    "boolean.base": "Urgent hiring must be a boolean value",
  }),
  requirements: Joi.array()
    .min(1)
    .items(Joi.string().trim().min(1).max(200))
    .required()
    .messages({
      "array.base": "Requirements must be a list of strings",
      "array.min": "At least one requirement is required",
      "string.base": "Each requirement must be a string",
      "string.empty": "Requirements cannot include empty entries",
      "string.min": "Each requirement must be at least 1 character long",
      "string.max": "Each requirement cannot exceed 200 characters",
      "any.required": "Requirements are required",
    }),
  jobType: Joi.string()
    .valid(...Object.values(JobType))
    .default(JobType.fullTime)
    .messages({
      "any.only": `Job type must be one of: ${Object.values(JobType).join(", ")}`,
    }),
  location: Joi.string().trim().min(1).max(200).required().messages({
    "string.base": "Location must be a string",
    "string.empty": "Location cannot be empty",
    "string.min": "Location must be at least 1 character long",
    "string.max": "Location cannot exceed 200 characters",
    "any.required": "Location is required",
  }),
  salary: Joi.string().trim().min(1).max(50).required().messages({
    "string.base": "Salary must be a string",
    "string.empty": "Salary cannot be empty",
    "string.min": "Salary must be at least 1 character long",
    "string.max": "Salary cannot exceed 50 characters",
    "any.required": "Salary is required",
  }),
  deadline: Joi.date().required().messages({
    "date.base": "Deadline must be a valid date",
    "any.required": "Deadline is required",
  }),
  status: Joi.string()
    .valid(...Object.values(Status))
    .default(Status.open)
    .messages({
      "any.only": `Status must be one of: ${Object.values(Status).join(", ")}`,
    }),
});

const jobUpdateValidationSchema = Joi.object({
  title: Joi.string().trim().min(1).max(100).optional().messages({
    "string.base": "Job title must be a string",
    "string.empty": "Job title cannot be empty",
    "string.min": "Job title must be at least 1 character long",
    "string.max": "Job title cannot exceed 100 characters",
  }),
  department: Joi.string().trim().min(1).max(50).optional().messages({
    "string.base": "Department must be a string",
    "string.empty": "Department cannot be empty",
    "string.min": "Department must be at least 1 character long",
    "string.max": "Department cannot exceed 50 characters",
  }),
  description: Joi.string().trim().max(5000).allow("").optional().messages({
    "string.base": "Description must be a string",
    "string.max": "Description cannot exceed 5000 characters",
  }),
  email: Joi.string().trim().email().min(1).max(100).optional().messages({
    "string.email": "Email must be a valid email address",
    "string.empty": "Email cannot be empty",
    "string.min": "Email must be at least 1 character long",
    "string.max": "Email cannot exceed 100 characters",
  }),
  phone: Joi.string()
    .trim()
    .min(10)
    .max(10)
    .pattern(/^\d{10}$/)
    .optional()
    .messages({
      "string.base": "Phone number must be a string",
      "string.empty": "Phone number cannot be empty",
      "string.min": "Phone number must be exactly 10 digits",
      "string.max": "Phone number must be exactly 10 digits",
      "string.pattern.base": "Phone number must contain exactly 10 digits",
    }),
  benefits: Joi.array()
    .min(1)
    .items(Joi.string().trim().min(1).max(200))
    .optional()
    .messages({
      "array.base": "Benefits must be a list of strings",
      "array.min": "At least one benefit is required if provided",
      "string.base": "Each benefit must be a string",
      "string.empty": "Benefits cannot include empty entries",
      "string.min": "Each benefit must be at least 1 character long",
      "string.max": "Each benefit cannot exceed 200 characters",
    }),
  isUrgent: Joi.boolean().optional().messages({
    "boolean.base": "Urgent hiring must be a boolean value",
  }),
  responsibilities: Joi.array()
    .min(1)
    .items(Joi.string().trim().min(1).max(200))
    .optional()
    .messages({
      "array.base": "Responsibilities must be a list of strings",
      "array.min": "At least one responsibility is required if provided",
      "string.base": "Each responsibility must be a string",
      "string.empty": "Responsibilities cannot include empty entries",
      "string.min": "Each responsibility must be at least 1 character long",
      "string.max": "Each responsibility cannot exceed 200 characters",
    }),
  requirements: Joi.array()
    .min(1)
    .items(Joi.string().trim().min(1).max(200))
    .optional()
    .messages({
      "array.base": "Requirements must be a list of strings",
      "array.min": "At least one requirement is required if provided",
      "string.base": "Each requirement must be a string",
      "string.empty": "Requirements cannot include empty entries",
      "string.min": "Each requirement must be at least 1 character long",
      "string.max": "Each requirement cannot exceed 200 characters",
    }),
  jobType: Joi.string()
    .valid(...Object.values(JobType))
    .insensitive()
    .optional()
    .messages({
      "any.only": `Job type must be one of: ${Object.values(JobType).join(", ")}`,
    }),
  location: Joi.string().trim().min(1).max(200).optional().messages({
    "string.base": "Location must be a string",
    "string.empty": "Location cannot be empty",
    "string.min": "Location must be at least 1 character long",
    "string.max": "Location cannot exceed 200 characters",
  }),
  salary: Joi.string().trim().min(1).max(50).optional().messages({
    "string.base": "Salary must be a string",
    "string.empty": "Salary cannot be empty",
    "string.min": "Salary must be at least 1 character long",
    "string.max": "Salary cannot exceed 50 characters",
  }),
  deadline: Joi.date()
    .min("now")
    .optional()
    .messages({
      "date.base": "Deadline must be a valid date",
      "date.min": "Deadline cannot be in the past",
    }),
  status: Joi.string()
    .valid(...Object.values(Status))
    .optional()
    .messages({
      "any.only": `Status must be one of: ${Object.values(Status).join(", ")}`,
    }),
});

module.exports = {
  validateJobCreation: handleValidation(jobCreationSchema),
  validateJobUpdate: handleValidation(jobUpdateValidationSchema),
};