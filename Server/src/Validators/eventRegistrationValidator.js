const Joi = require("joi");
const { handleValidation } = require("../utils/validationHandler");

const eventRegistrationSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Full name must be a string",
    "string.min": "Full name must be at least 2 characters long",
    "string.max": "Full name cannot exceed 100 characters",
    "any.required": "Full name is required",
  }),
  email: Joi.string()
    .trim()
    .email({ tlds: { allow: false } })
    .required()
    .messages({
      "string.base": "Email must be a string",
      "string.empty": "Email is required",
      "string.email": "Email must be a valid email address",
      "any.required": "Email is required",
    }),
  phoneNumber: Joi.string()
    .trim()
    .pattern(/^[0-9]{10}$/)
    .allow("")
    .optional()
    .messages({
      "string.base": "Phone number must be a string",
      "string.pattern.base": "Phone number must be a 10-digit number",
    }),
  organizationName: Joi.string().trim().max(100).allow("").optional().messages({
    "string.base": "Organization name must be a string",
    "string.max": "Organization name cannot exceed 100 characters",
  }),
  eventDiscoverySource: Joi.string()
    .trim()
    .max(100)
    .allow("")
    .optional()
    .messages({
      "string.base": "Event discovery source must be a string",
      "string.max": "Event discovery source cannot exceed 100 characters",
    }),
  notes: Joi.string().trim().max(500).allow("").optional().messages({
    "string.base": "Notes must be a string",
    "string.max": "Notes cannot exceed 500 characters",
  }),

});

module.exports = {
  validateEventRegistration: handleValidation(eventRegistrationSchema),
};
