const Joi = require("joi");
const { handleValidation } = require("../utils/validationHandler");

const mediaSchema = Joi.object({
  caption: Joi.string().trim().allow("").optional().messages({
    "string.empty":
      "Caption cannot be an empty string unless explicitly allowed",
  }),
  event: Joi.string().trim().allow("").optional().messages({
    "string.empty": "Event cannot be an empty string unless explicitly allowed",
  }),
});

module.exports = { mediaValidation: handleValidation(mediaSchema) };
