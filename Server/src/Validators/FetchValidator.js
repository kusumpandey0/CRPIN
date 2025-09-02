const Joi = require("joi");
const { handleValidation } = require("../utils/validationHandler");

//schema for validating page and limit in event fetch
const FetchSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1).messages({
    "number.min": "Page number cannot be less than 1",
  }),
  limit: Joi.number().integer().min(1).max(100).default(2).messages({
    "number.min": "Limit cannot be less than 1",
    "number.max": "Limit cannot exceed 100",
  }),
});
module.exports = { validateFetch: handleValidation(FetchSchema, "query") };
