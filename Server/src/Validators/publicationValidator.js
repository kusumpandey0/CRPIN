const Joi = require("joi");
const { handleValidation } = require("../utils/validationHandler");



// Joi schema for validation
const publicationCreateSchema = Joi.object({
  title: Joi.string().required().messages({
    "string.empty": "Title is required",
    "any.required": "Title is required",
  }),
  types: Joi.string()
    .required()
    .messages({
      "any.required": "Type is required",
    }),
  categories: Joi.string().min(1).optional().messages({
    "string.base": "Category must be an string",
  }),


  readTime: Joi.string().optional().messages({
    "string.empty": "Read time is required",
    "any.required": "Read time is required",
  }),
  abstract: Joi.string().required().messages({
    "string.empty": "Abstract is required",
    "any.required": "Abstract is required",
  }),
  introduction: Joi.string().optional().allow("").messages({
    "string.base": "Introduction must be a string",
  }),
  methodology: Joi.string().optional().allow("").messages({
    "string.base": "Methodology must be a string",
  }),
  findings: Joi.string().optional().allow("").messages({
    "string.base": "Findings must be a string",
  }),
  discussion: Joi.string().optional().allow("").messages({
    "string.base": "Discussion must be a string",
  }),
  conclusion: Joi.string().optional().allow("").messages({
    "string.base": "Conclusion must be a string",
  }),
  pdfUrl: Joi.string().uri().optional().allow("").messages({
    "string.uri": "PDF URL must be a valid URL",
  }),
  doi: Joi.string()
    .pattern(/^10\.\d{4,9}\/[-._;()/:A-Z0-9]+$/i)
    .optional()
    .allow("")
    .messages({
      "string.pattern.base":
        "DOI must be a valid DOI format (e.g., 10.1000/xyz123)",
    }),
  journal: Joi.string().optional().allow("").messages({
    "string.base": "Journal must be a string",
  }),
  volume: Joi.string().optional().allow("").messages({
    "string.base": "Volume must be a string",
  }),
  issue: Joi.string().optional().allow("").messages({
    "string.base": "Issue must be a string",
  }),
  pages: Joi.string().optional().allow("").messages({
    "string.base": "Pages must be a string",
  }),
  publisher: Joi.string().optional().allow("").messages({
    "string.base": "Publisher must be a string",
  }),
  keywords: Joi.string().optional().allow("").messages({
    "string.base": "Keywords must be strings",
  }),
 
  
});

// Joi schema for updating a publication
const publicationUpdateSchema = Joi.object({
  title: Joi.string().optional().messages({
    "string.empty": "Title cannot be empty",
  }),
  types: Joi.string()
    .optional()
    .messages({
      "string.base": "Type must be string",
    }),
  categories: Joi.array().items(Joi.string()).min(1).optional().messages({
    "array.base": "Categories must be an array",
    "array.min": "At least one category is required if provided",
  }),
  authors: Joi.array()
    .items(Joi.string().required())
    .min(1)
    .optional()
    .messages({
      "array.min": "At least one author is required if provided",
      "string.empty": "Author name cannot be empty",
    }),
  publishDate: Joi.date().iso().optional().messages({
    "date.base": "Publish date must be a valid ISO date",
  }),
  readTime: Joi.string().optional().messages({
    "string.empty": "Read time cannot be empty",
  }),
  abstract: Joi.string().optional().messages({
    "string.empty": "Abstract cannot be empty",
  }),
  introduction: Joi.string().optional().allow("").messages({
    "string.base": "Introduction must be a string",
  }),
  methodology: Joi.string().optional().allow("").messages({
    "string.base": "Methodology must be a string",
  }),
  findings: Joi.string().optional().allow("").messages({
    "string.base": "Findings must be a string",
  }),
  discussion: Joi.string().optional().allow("").messages({
    "string.base": "Discussion must be a string",
  }),
  conclusion: Joi.string().optional().allow("").messages({
    "string.base": "Conclusion must be a string",
  }),
  pdfUrl: Joi.string().uri().optional().allow("").messages({
    "string.uri": "PDF URL must be a valid URL",
  }),
  doi: Joi.string()
    .pattern(/^10\.\d{4,9}\/[-._;()/:A-Z0-9]+$/i)
    .optional()
    .allow("")
    .messages({
      "string.pattern.base":
        "DOI must be a valid DOI format (e.g., 10.1000/xyz123)",
    }),
  journal: Joi.string().optional().allow("").messages({
    "string.base": "Journal must be a string",
  }),
  volume: Joi.string().optional().allow("").messages({
    "string.base": "Volume must be a string",
  }),
  issue: Joi.string().optional().allow("").messages({
    "string.base": "Issue must be a string",
  }),
  pages: Joi.string().optional().allow("").messages({
    "string.base": "Pages must be a string",
  }),
  publisher: Joi.string().optional().allow("").messages({
    "string.base": "Publisher must be a string",
  }),
  keywords: Joi.array().items(Joi.string()).optional().messages({
    "string.base": "Keywords must be strings",
  }),
  references: Joi.array().items(Joi.string()).optional().messages({
    "string.base": "References must be strings",
  }),
  tags: Joi.array().items(Joi.string()).min(1).optional().messages({
    "array.base": "Tags must be an array",
    "array.min": "At least one tag is required if provided",
  }),
});

module.exports = {
  validatePublicationCreation: handleValidation(publicationCreateSchema),
  validatePublicationUpdate: handleValidation(publicationUpdateSchema),
};
