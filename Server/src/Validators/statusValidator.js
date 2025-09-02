const Joi = require("joi");
const { handleValidation } = require("../utils/validationHandler");

// Schema for status update
const eventStatusSchema = Joi.object({
  status: Joi.string()
    .valid("active", "inactive") // Restrict to "active" or "inactive"
    .required()
    .messages({
      "string.base": "Status must be a string",
      "any.only": "Status must be either 'active' or 'inactive'",
      "any.required": "Status is required",
    }),
});

module.exports = {
  validateEventStatus: handleValidation(eventStatusSchema),
};