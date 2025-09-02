const Joi = require("joi");
const { handleValidation } = require("../utils/validationHandler");

// Define the ApplicationStatus enum (mirroring the Mongoose schema)
const ApplicationStatus = {
  Pending: "pending",
  Approved: "approved",
  Rejected: "rejected",
};

// Joi schema for volunteer application validation
const volunteerApplicationSchema = Joi.object({
  fullName: Joi.string().trim().required().messages({
    "string.base": "Applicant name must be a string",
    "any.required": "Applicant name is required",
  }),

  email: Joi.string()
    .trim()
    .email() // Validates email format
    .required()
    .messages({
      "string.base": "Email must be a string",
      "string.email": "Email must be a valid email address",
      "any.required": "Email is required",
    }),

  phoneNumber: Joi.string().trim().min(10).max(10).required().messages({
    "string.base": "Phone number must be a string",
    "string.min": "Phone number must be 10 digits",
    "string.max": "Phone number must be 10 digits",
    "any.required": "Phone number is required",
  }),
  linkedInURL: Joi.string().trim().messages({
    "string.base": "Linkdlink URL must be a string",
  }),
  experience: Joi.string().trim().required().messages({
    "string.base": "Experience must be a string",
    "any.required": "Experience is required",
  }),
  heardAboutUs: Joi.string().trim().required().messages({
    "string.base": "Heard about us must be a string",
    "any.required": "Heard about us is required",
  }),
  status: Joi.string()
    .trim()
    .valid(...Object.values(ApplicationStatus)) // Restricts to enum values
    .default(ApplicationStatus.Pending) // Matches Mongoose default
    .optional()
    .messages({
      "string.base": "Status must be a string",
      "any.only": "Status must be one of: pending, approved, rejected",
    }),
    motivation:Joi.string().trim().required().messages({
      "string.base": "Motivation must be a string",
      "any.required": "Motivation is required",
    }),
    availability:Joi.string().trim().required().messages({
      "string.base": "Availability must be a string",
      "any.required": "Availability is required",
    }),
});


module.exports = {
  volunteerValidation: handleValidation(volunteerApplicationSchema),
};
