const Joi = require("joi");
const { handleValidation } = require("../utils/validationHandler");

// Define MessageStatus enum
const MessageStatus = {
  Pending: "pending",
  Resolved: "resolved",
};

// JOI schema
const contactMessageCreationSchema = Joi.object({
  name: Joi.string().trim().required().messages({
    "string.base": "Name must be a string",
    "string.empty": "Name is required",
    "any.required": "Name is required",
  }),

  email: Joi.string().trim().email().required().messages({
    "string.base": "Email must be a string",
    "string.email": "Email must be a valid email address",
    "string.empty": "Email is required",
    "any.required": "Email is required",
  }),

  message: Joi.string().trim().required().messages({
    "string.base": "Message must be a string",
    "string.empty": "Message is required",
    "any.required": "Message is required",
  }),
  subject: Joi.string().trim().required().messages({
    "string.base": "Subject must be a string",
    "string.empty": "Subject is required",
    "any.required": "Subject is required",
  }),
});

module.exports = {
  contactMessageCreationValidation: handleValidation(
    contactMessageCreationSchema
  ),
};
