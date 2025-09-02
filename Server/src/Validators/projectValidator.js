const Joi = require("joi");
const { handleValidation } = require("../utils/validationHandler");
const { Types } = require("mongoose");

const projectCreateSchema = Joi.object({
  title: Joi.string().trim().min(3).required().messages({
    "string.base": "Title must be a string",
    "string.min": "Title must be at least 3 characters long",
    "any.required": "Title is required",
    "string.empty": "Title cannot be an empty string",
  }),
  slug: Joi.string().trim().allow("").optional().messages({
    // Changed from Slug
    "string.base": "Slug must be a string",
  }),
  categories: Joi.string().min(1).optional().messages({
    "string.min":
      "At least one category is required if categories are provided",
  }),
  status: Joi.string()
    .valid("Active", "Completed", "Planning", "On Hold")
    .default("Active")
    .messages({
      "string.base": "Status must be a string",
      "any.only":
        "Status must be one of 'Active', 'Completed', 'Planning', or 'On Hold'",
    }),
  timeline: Joi.string().trim().optional().messages({
    // Changed from timeLine
    "string.base": "Timeline must be a string",
  }),
  address: Joi.string().trim().optional().messages({
    "string.base": "Address must be a string",
  }),
  budget: Joi.string().trim().optional().messages({
    "string.base": "Budget must be a string",
  }),
  imageUrl: Joi.string().trim().optional().allow("").messages({
    "string.base": "Image URL must be a string",
  }),
  shortDescription: Joi.string().trim().allow("").optional().messages({
    "string.base": "Short description must be a string",
    "string.min": "Short description must be at least 10 characters long",
    "string.empty": "Short description cannot be an empty string",
  }),
  fullDescription: Joi.string().trim().allow("").min(20).optional().messages({
    "string.base": "Full description must be a string",
    "string.min": "Full description must be at least 20 characters long",
    "string.empty": "Full description cannot be an empty string",
  }),
  background: Joi.string().trim().allow("").optional().messages({
    "string.base": "Background must be a string",
  }),
  methodology: Joi.string().trim().allow("").optional().messages({
    "string.base": "Methodology must be a string",
  }),
  beneficiaries: Joi.string().trim().allow("").optional().messages({
    "string.base": "Beneficiaries must be a string",
  }),
  impact: Joi.string().trim().allow("").optional().messages({
    "string.base": "Impact must be a string",
  }),
  projectGoals: Joi.array()
    .items(Joi.string().trim().allow("").optional())
    .optional()
    .messages({
      "array.base": "Project goals must be an array",
    }),
  projectObjectives: Joi.array()
    .items(Joi.string().trim().allow("").optional())
    .optional()
    .messages({
      "array.base": "Project objectives must be an array",
    }),
  successMetrics: Joi.array()
    .items(Joi.string().trim().allow("").optional())
    .optional()
    .messages({
      "array.base": "Success metrics must be an array",
    }),
  projectTeam: Joi.object({
    members: Joi.array()
      .items(
        Joi.string()
          .custom((value, helpers) => {
            if (!Types.ObjectId.isValid(value)) {
              return helpers.error("any.invalid", {
                message: `"${value}" is not a valid ObjectId. It must be a 24-character hexadecimal string.`,
              });
            }
            return value;
          })
          .optional()
      )
      .optional()
      .messages({
        "array.base": "Members must be an array",
      }),
    newMembers: Joi.array()
      .items(
        Joi.object({
          name: Joi.string().trim().min(1).optional().messages({
            "string.base": "Name must be a string",
            "string.min": "Name must be at least 1 character long",
          }),
          designation: Joi.string().trim().min(1).optional().messages({
            "string.base": "Designation must be a string",
            "string.min": "Designation must be at least 1 character long",
          }),
        })
      )
      .optional()
      .messages({
        "array.base": "NewMembers must be an array",
      }),
  })
    .optional()
    .messages({
      "object.base": "Project team must be an object",
    }),
  relatedResources: Joi.array()
    .items(
      Joi.object({
        title: Joi.string().trim().min(1).optional().messages({
          "string.base": "Resource title must be a string",
          "string.min": "Resource title must be at least 1 character long",
        }),
        url: Joi.string().trim().uri().optional().messages({
          "string.base": "Resource URL must be a string",
          "string.uri": "Resource URL must be a valid URL",
        }),
      })
    )
    .optional()
    .messages({
      "array.base": "Related resources must be an array",
    }),
  upcomingEvents: Joi.array()
    .items(
      Joi.object({
        title: Joi.string().trim().min(1).optional().messages({
          "string.base": "Event title must be a string",
          "string.min": "Event title must be at least 1 character long",
        }),
        date: Joi.date().iso().optional().messages({
          "date.base": "Event date must be a valid date",
          "date.iso": "Event date must be in ISO format",
        }),
      })
    )
    .optional()
    .messages({
      "array.base": "Upcoming events must be an array",
    }),
  isFeatured: Joi.boolean().default(false).messages({
    "boolean.base": "isFeatured must be a boolean",
  }),
});

const projectUpdateSchema = Joi.object({
  title: Joi.string().trim().min(3).optional().messages({
    "string.base": "Title must be a string",
    "string.min": "Title must be at least 3 characters long",
    "string.empty": "Title cannot be an empty string",
  }),
  slug: Joi.string().trim().optional().messages({
    "string.base": "Slug must be a string",
  }),
  categories: Joi.array().items(Joi.string()).optional().messages({
    "array.base": "Categories must be an array",
  }),
  status: Joi.string()
    .valid("Active", "Completed", "Planning", "On Hold")
    .default("Active")
    .messages({
      "string.base": "Status must be a string",
      "any.only":
        "Status must be one of 'Active', 'Completed', 'Planning', or 'On Hold'",
    }),
  timeline: Joi.string().trim().optional().messages({
    "string.base": "Timeline must be a string",
  }),
  address: Joi.string().trim().optional().messages({
    "string.base": "Address must be a string",
  }),
  budget: Joi.string().trim().optional().messages({
    "string.base": "Budget must be a string",
  }),
  imageUrl: Joi.string().trim().optional().allow("").messages({
    "string.base": "Image URL must be a string",
  }),
  shortDescription: Joi.string().trim().optional().messages({
    "string.base": "Short description must be a string",
    "string.min": "Short description must be at least 10 characters long",
    "string.empty": "Short description cannot be an empty string",
  }),
  fullDescription: Joi.string().trim().optional().messages({
    "string.base": "Full description must be a string",
    "string.min": "Full description must be at least 20 characters long",
    "string.empty": "Full description cannot be an empty string",
  }),
  background: Joi.string().trim().optional().messages({
    "string.base": "Background must be a string",
  }),
  methodology: Joi.string().trim().optional().messages({
    "string.base": "Methodology must be a string",
  }),
  beneficiaries: Joi.string().trim().optional().messages({
    "string.base": "Beneficiaries must be a string",
  }),
  impact: Joi.string().trim().optional().messages({
    "string.base": "Impact must be a string",
  }),
  projectGoals: Joi.array()
    .items(
      Joi.string().trim().min(3).required().messages({
        "string.base": "Each project goal must be a string",
        "string.min": "Each project goal must be at least 3 characters long",
        "any.required": "Each project goal is required",
        "string.empty": "Each project goal cannot be an empty string",
      })
    )
    .optional()
    .messages({
      "array.base": "Project goals must be an array",
    }),
  projectObjectives: Joi.array()
    .items(
      Joi.string().trim().min(3).required().messages({
        "string.base": "Each project objective must be a string",
        "string.min":
          "Each project objective must be at least 3 characters long",
        "any.required": "Each project objective is required",
        "string.empty": "Each project objective cannot be an empty string",
      })
    )
    .optional()
    .messages({
      "array.base": "Project objectives must be an array",
    }),
  successMetrics: Joi.array()
    .items(
      Joi.string().trim().min(3).required().messages({
        "string.base": "Each success metric must be a string",
        "string.min": "Each success metric must be at least 3 characters long",
        "any.required": "Each success metric is required",
        "string.empty": "Each success metric cannot be an empty string",
      })
    )
    .optional()
    .messages({
      "array.base": "Success metrics must be an array",
    }),
  projectTeam: Joi.object({
    members: Joi.array()
      .items(
        Joi.string()
          .custom((value, helpers) => {
            if (!Types.ObjectId.isValid(value)) {
              return helpers.error("any.invalid", {
                message: `"${value}" is not a valid ObjectId. It must be a 24-character hexadecimal string.`,
              });
            }
            return value;
          })
          .required()
          .messages({
            "string.base": "Each member ID must be a string.",
            "any.required": "Each member ID is required in the members array.",
          })
      )
      .min(1)
      .optional()
      .messages({
        "array.base": "Members must be an array.",
        "array.min": "At least one member is required if members are provided.",
      }),
    newMembers: Joi.array()
      .items(
        Joi.object({
          name: Joi.string().trim().min(1).required().messages({
            "string.base": "Name must be a string.",
            "string.min": "Name must be at least 1 character long.",
            "any.required": "Name is required for each new member.",
            "string.empty": "Name cannot be an empty string.",
          }),
          designation: Joi.string().trim().min(1).required().messages({
            "string.base": "Designation must be a string.",
            "string.min": "Designation must be at least 1 character long.",
            "any.required": "Designation is required for each new member.",
            "string.empty": "Designation cannot be an empty string.",
          }),
        }).messages({
          "object.base":
            "Each new member must be an object with name and designation.",
        })
      )
      .optional()
      .messages({
        "array.base": "NewMembers must be an array.",
        "array.min":
          "At least one new member is required if newMembers are provided.",
      }),
  })
    .optional()
    .messages({
      "object.base": "Project team must be an object.",
    }),
  relatedResources: Joi.array()
    .items(
      Joi.object({
        title: Joi.string().trim().min(1).required().messages({
          "string.base": "Resource title must be a string",
          "string.min": "Resource title must be at least 1 character long",
          "any.required": "Resource title is required",
          "string.empty": "Resource title cannot be an empty string",
        }),
        url: Joi.string().trim().uri().required().messages({
          "string.base": "Resource URL must be a string",
          "string.uri": "Resource URL must be a valid URL",
          "any.required": "Resource URL is required",
          "string.empty": "Resource URL cannot be an empty string",
        }),
      }).messages({
        "object.base": "Each resource must be an object with title and URL",
      })
    )
    .optional()
    .messages({
      "array.base": "Related resources must be an array",
    }),
  upcomingEvents: Joi.array()
    .items(
      Joi.object({
        title: Joi.string().trim().min(1).required().messages({
          "string.base": "Event title must be a string",
          "string.min": "Event title must be at least 1 character long",
          "any.required": "Event title is required",
          "string.empty": "Event title cannot be an empty string",
        }),
        date: Joi.date().iso().required().messages({
          "date.base": "Event date must be a valid date",
          "date.iso": "Event date must be in ISO format",
          "any.required": "Event date is required",
        }),
      }).messages({
        "object.base": "Each event must be an object with title and date",
      })
    )
    .optional()
    .messages({
      "array.base": "Upcoming events must be an array",
    }),
  isFeatured: Joi.boolean().optional().messages({
    "boolean.base": "isFeatured must be a boolean",
  }),
});

module.exports = {
  validateProjectCreate: handleValidation(projectCreateSchema),
  validateProjectUpdate: handleValidation(projectUpdateSchema),
};
