const Joi = require("joi");
const { handleValidation } = require("../utils/validationHandler");

// Joi schema for website setting creation validation
const websiteSettingCreationSchema = Joi.object({
  name: Joi.string().trim().required().messages({
    "string.base": "Name must be a string",
    "any.required": "Name is required",
  }),
  description: Joi.string().trim().required().messages({
    "string.base": "Description must be a string",
    "any.required": "Description is required",
  }),
  email: Joi.string().email().trim().required().messages({
    "string.base": "Email must be a string",
    "string.email": "Email must be a valid email address",
    "any.required": "Email is required",
  }),
  contactNumber: Joi.string()
    .pattern(/^\d{10}$/)
    .required()
    .messages({
      "string.base": "Contact number must be a string",
      "string.pattern.base": "Contact number must be exactly 10 digits",
      "any.required": "Contact number is required",
    }),
  address: Joi.string().trim().required().messages({
    "string.base": "Address must be a string",
    "any.required": "Address is required",
  }),
  socialMedia: Joi.array()
    .items(
      Joi.object({
        name: Joi.string().trim().optional().messages({
          "string.base": "Social media name must be a string",
        }),
        link: Joi.string().uri().trim().optional().messages({
          "string.base": "Social media link must be a string",
          "string.uri": "Social media link must be a valid URL",
        }),
      })
    )
    .required()
    .min(1)
    .messages({
      "array.base": "Social media must be an array",
      "array.min": "Social media must contain at least one entry",
      "any.required": "Social media is required",
    }),
  privacyPolicy: Joi.string().trim().optional().messages({
    "string.base": "Privacy policy must be a string",
  }),
  termsAndConditions: Joi.string().trim().optional().messages({
    "string.base": "Terms and conditions must be a string",
  }),
});

// Joi schema for website setting update validation
const websiteSettingUpdateSchema = Joi.object({
  name: Joi.string().trim().optional().messages({
    "string.base": "Name must be a string",
  }),
  description: Joi.string().trim().optional().messages({
    "string.base": "Description must be a string",
  }),
  email: Joi.string().email().trim().optional().messages({
    "string.base": "Email must be a string",
    "string.email": "Email must be a valid email address",
  }),
  contactNumber: Joi.string()
    .pattern(/^\d{10}$/)
    .optional()
    .messages({
      "string.base": "Contact number must be a string",
      "string.pattern.base": "Contact number must be exactly 10 digits",
    }),
  address: Joi.string().trim().optional().messages({
    "string.base": "Address must be a string",
  }),
  socialMedia: Joi.array()
    .items(
      Joi.object({
        name: Joi.string().trim().optional().messages({
          "string.base": "Social media name must be a string",
        }),
        link: Joi.string().uri().trim().optional().messages({
          "string.base": "Social media link must be a string",
          "string.uri": "Social media link must be a valid URL",
        }),
      })
    )
    .optional()
    .min(1)
    .messages({
      "array.base": "Social media must be an array",
      "array.min": "Social media must contain at least one entry",
    }),
  privacyPolicy: Joi.string().trim().optional().messages({
    "string.base": "Privacy policy must be a string",
  }),
  termsAndConditions: Joi.string().trim().optional().messages({
    "string.base": "Terms and conditions must be a string",
  }),
});

module.exports = {
  validateWebsiteSettingCreation: handleValidation(
    websiteSettingCreationSchema
  ),
  validateWebsiteSettingUpdate: handleValidation(websiteSettingUpdateSchema),
};
