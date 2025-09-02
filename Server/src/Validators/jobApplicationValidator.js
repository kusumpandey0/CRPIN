const Joi = require("joi");
const { handleValidation } = require("../utils/validationHandler");

const ApplicationStatus = {
  New: "new",
  Reviewed: "reviewed",
  Interviewing: "interviewing",
  Hired: "hired",
  Rejected: "rejected",
};

const jobApplicationCreateValidationSchema = Joi.object({
  fullName: Joi.string().trim().min(1).max(100).required().messages({
    "string.base": "Full name must be a string",
    "string.empty": "Full name cannot be empty",
    "string.min": "Full name must be at least 1 character long",
    "string.max": "Full name cannot exceed 100 characters",
    "any.required": "Full name is required",
  }),
  email: Joi.string().trim().email().min(1).max(100).required().messages({
    "string.email": "Email must be a valid email address",
    "string.empty": "Email cannot be empty",
    "string.min": "Email must be at least 1 character long",
    "string.max": "Email cannot exceed 100 characters",
    "any.required": "Email is required",
  }),
  phoneNumber: Joi.string()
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
  linkedInURL: Joi.string()
    .trim()
    .allow("")
    .uri()
    .max(200)
    .optional()
    .messages({
      "string.base": "LinkedIn URL must be a string",
      "string.uri": "LinkedIn URL must be a valid URL",
      "string.max": "LinkedIn URL cannot exceed 200 characters",
    }),

  experience: Joi.string().trim().min(1).max(200).required().messages({
    "string.base": "Experience must be a string",
    "string.empty": "Experience cannot be empty",
    "string.min": "Experience must be at least 1 character long",
    "string.max": "Experience cannot exceed 200 characters",
    "any.required": "Experience is required",
  }),
  heardAboutUs: Joi.string().trim().max(200).optional().messages({
    "string.base": "Heard about us must be a string",
    "string.max": "Heard about us cannot exceed 200 characters",
  }),
  status: Joi.string()
    .valid(...Object.values(ApplicationStatus))
    .default(ApplicationStatus.New)
    .messages({
      "any.only":
        "Status must be one of: " + Object.values(ApplicationStatus).join(", "),
    }),
});

module.exports = {
  validateJobApplicationCreation: handleValidation(
    jobApplicationCreateValidationSchema
  ),
};
