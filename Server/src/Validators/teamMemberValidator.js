const Joi = require("joi");
const { handleValidation } = require("../utils/validationHandler");

// Create TeamMember Schema
const createTeamMemberSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required()
    .messages({
      "string.empty": "Name is required",
      "string.min": "Name must be at least 2 characters",
      "string.max": "Name cannot exceed 100 characters",
      "any.required": "Name is required",
    }),
  role: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required()
    .messages({
      "string.empty": "Role is required",
      "string.min": "Role must be at least 2 characters",
      "string.max": "Role cannot exceed 100 characters",
      "any.required": "Role is required",
    }),
  shortBio: Joi.string()
    .trim()
    .min(10)
    .max(500)
    .required()
    .messages({
      "string.empty": "Short bio is required",
      "string.min": "Short bio must be at least 10 characters",
      "string.max": "Short bio cannot exceed 500 characters",
      "any.required": "Short bio is required",
    }),
  fullBio: Joi.string()
    .trim()
    .min(10)
    .max(2000)
    .required()
    .messages({
      "string.empty": "Full bio is required",
      "string.min": "Full bio must be at least 10 characters",
      "string.max": "Full bio cannot exceed 2000 characters",
      "any.required": "Full bio is required",
    }),
  location: Joi.string()
    .trim()
    .min(2)
    .max(200)
    .required()
    .messages({
      "string.empty": "Address is required",
      "string.min": "Address must be at least 2 characters",
      "string.max": "Address cannot exceed 200 characters",
      "any.required": "Address is required",
    }),
  phone: Joi.string()
    .trim()
    .min(5)
    .max(20)
    .required()
    .messages({
      "string.empty": "Phone number is required",
      "string.min": "Phone number must be at least 5 characters",
      "string.max": "Phone number cannot exceed 20 characters",
      "any.required": "Phone number is required",
    }),
 
  linkedin: Joi.string()
    .trim()
    .uri()
    .min(10)
    .max(500)
    .required()
    .messages({
      "string.empty": "LinkedIn URL is required",
      "string.uri": "LinkedIn URL must be a valid URL",
      "string.min": "LinkedIn URL must be at least 10 characters",
      "string.max": "LinkedIn URL cannot exceed 500 characters",
      "any.required": "LinkedIn URL is required",
    }),
  twitter: Joi.string()
    .trim()
    .uri()
    .min(10)
    .max(500)
    .required()
    .messages({
      "string.empty": "Twitter URL is required",
      "string.uri": "Twitter URL must be a valid URL",
      "string.min": "Twitter URL must be at least 10 characters",
      "string.max": "Twitter URL cannot exceed 500 characters",
      "any.required": "Twitter URL is required",
    }),
  // expertise: Joi.array()
  //   .items(
  //     Joi.string()
  //       .trim()
  //       .min(2)
  //       .max(50)
  //       .required()
  //       .messages({
  //         "string.empty": "Expertise item cannot be empty",
  //         "string.min": "Expertise item must be at least 2 characters",
  //         "string.max": "Expertise item cannot exceed 50 characters",
  //         "any.required": "Expertise item is required",
  //       })
  //   )
  //   .min(0)
  //   .max(20)
  //   .optional()
  //   .messages({
  //     "array.max": "Expertise array cannot exceed 20 items",
  //   }),
  email: Joi.string()
    .trim()
    .email()
    .min(5)
    .max(100)
    .required()
    .messages({
      "string.empty": "Email is required",
      "string.email": "Email must be a valid email address",
      "string.min": "Email must be at least 5 characters",
      "string.max": "Email cannot exceed 100 characters",
      "any.required": "Email is required",
    }),
  // educations: Joi.array()
  //   .items(
  //     Joi.object({
  //       degree: Joi.string()
  //         .trim()
  //         .min(2)
  //         .max(100)
  //         .required()
  //         .messages({
  //           "string.empty": "Degree is required",
  //           "string.min": "Degree must be at least 2 characters",
  //           "string.max": "Degree cannot exceed 100 characters",
  //           "any.required": "Degree is required",
  //         }),
  //       institution: Joi.string()
  //         .trim()
  //         .min(2)
  //         .max(100)
  //         .required()
  //         .messages({
  //           "string.empty": "Institution is required",
  //           "string.min": "Institution must be at least 2 characters",
  //           "string.max": "Institution cannot exceed 100 characters",
  //           "any.required": "Institution is required",
  //         }),
  //       year: Joi.string()
  //         .trim()
  //         .pattern(/^\d{4}$/)
  //         .required()
  //         .messages({
  //           "string.empty": "Year is required",
  //           "string.pattern.base": "Year must be a 4-digit number",
  //           "any.required": "Year is required",
  //         }),
  //     })
  //   )
  //   .min(0)
  //   .max(50)
  //   .optional()
  //   .messages({
  //     "array.max": "Educations array cannot exceed 50 items",
  //   }),
  // publications: Joi.array()
  //   .items(
  //     Joi.object({
  //       title: Joi.string()
  //         .trim()
  //         .min(2)
  //         .max(100)
  //         .required()
  //         .messages({
  //           "string.empty": "Publication title is required",
  //           "string.min": "Publication title must be at least 2 characters",
  //           "string.max": "Publication title cannot exceed 100 characters",
  //           "any.required": "Publication title is required",
  //         }),
  //       year: Joi.string()
  //         .trim()
  //         .pattern(/^\d{4}$/)
  //         .required()
  //         .messages({
  //           "string.empty": "Publication year is required",
  //           "string.pattern.base": "Publication year must be a 4-digit number",
  //           "any.required": "Publication year is required",
  //         }),
  //       journal: Joi.string()
  //         .trim()
  //         .min(2)
  //         .max(100)
  //         .required()
  //         .messages({
  //           "string.empty": "Journal is required",
  //           "string.min": "Journal must be at least 2 characters",
  //           "string.max": "Journal cannot exceed 100 characters",
  //           "any.required": "Journal is required",
  //         }),
  //     })
  //   )
  //   .min(0)
  //   .max(50)
  //   .optional()
  //   .messages({
  //     "array.max": "Publications array cannot exceed 50 items",
  //   }),
  // projects: Joi.array()
  //   .items(
  //     Joi.object({
  //       name: Joi.string()
  //         .trim()
  //         .min(2)
  //         .max(100)
  //         .required()
  //         .messages({
  //           "string.empty": "Project name is required",
  //           "string.min": "Project name must be at least 2 characters",
  //           "string.max": "Project name cannot exceed 100 characters",
  //           "any.required": "Project name is required",
  //         }),
  //       year: Joi.string()
  //         .trim()
  //         .pattern(/^\d{4}$/)
  //         .required()
  //         .messages({
  //           "string.empty": "Project year is required",
  //           "string.pattern.base": "Project year must be a 4-digit number",
  //           "any.required": "Project year is required",
  //         }),
  //       location: Joi.string()
  //         .trim()
  //         .min(2)
  //         .max(100)
  //         .required()
  //         .messages({
  //           "string.empty": "Project location is required",
  //           "string.min": "Project location must be at least 2 characters",
  //           "string.max": "Project location cannot exceed 100 characters",
  //           "any.required": "Project location is required",
  //         }),
  //     })
  //   )
  //   .min(0)
  //   .max(50)
  //   .optional()
  //   .messages({
  //     "array.max": "Projects array cannot exceed 50 items",
  //   }),
  category:Joi.string().required()
    .messages({
      "string.base": " Category must be a string",
      "any.required": "Category is required",
    }),
});

// Update TeamMember Schema
const updateTeamMemberSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .optional()
    .messages({
      "string.empty": "Name cannot be empty",
      "string.min": "Name must be at least 2 characters",
      "string.max": "Name cannot exceed 100 characters",
    }),
  Role: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .optional()
    .messages({
      "string.empty": "Role cannot be empty",
      "string.min": "Role must be at least 2 characters",
      "string.max": "Role cannot exceed 100 characters",
    }),
  shortBio: Joi.string()
    .trim()
    .min(10)
    .max(500)
    .optional()
    .messages({
      "string.empty": "Short bio cannot be empty",
      "string.min": "Short bio must be at least 10 characters",
      "string.max": "Short bio cannot exceed 500 characters",
    }),
  fullBio: Joi.string()
    .trim()
    .min(10)
    .max(2000)
    .optional()
    .messages({
      "string.empty": "Full bio cannot be empty",
      "string.min": "Full bio must be at least 10 characters",
      "string.max": "Full bio cannot exceed 2000 characters",
    }),
  address: Joi.string()
    .trim()
    .min(2)
    .max(200)
    .optional()
    .messages({
      "string.empty": "Address cannot be empty",
      "string.min": "Address must be at least 2 characters",
      "string.max": "Address cannot exceed 200 characters",
    }),
  phone: Joi.string()
    .trim()
    .min(5)
    .max(20)
    .optional()
    .messages({
      "string.empty": "Contact number cannot be empty",
      "string.min": "Contact number must be at least 5 characters",
      "string.max": "Contact number cannot exceed 20 characters",
    }),
  linkedInUrl: Joi.string()
    .trim()
    .uri()
    .min(10)
    .max(500)
    .optional()
    .messages({
      "string.empty": "LinkedIn URL cannot be empty",
      "string.uri": "LinkedIn URL must be a valid URL",
      "string.min": "LinkedIn URL must be at least 10 characters",
      "string.max": "LinkedIn URL cannot exceed 500 characters",
    }),
  twitterUrl: Joi.string()
    .trim()
    .uri()
    .min(10)
    .max(500)
    .optional()
    .messages({
      "string.empty": "Twitter URL cannot be empty",
      "string.uri": "Twitter URL must be a valid URL",
      "string.min": "Twitter URL must be at least 10 characters",
      "string.max": "Twitter URL cannot exceed 500 characters",
    }),
  expertise: Joi.array()
    .items(
      Joi.string()
        .trim()
        .min(2)
        .max(50)
        .required()
        .messages({
          "string.empty": "Expertise item cannot be empty",
          "string.min": "Expertise item must be at least 2 characters",
          "string.max": "Expertise item cannot exceed 50 characters",
          "any.required": "Expertise item is required",
        })
    )
    .min(0)
    .max(20)
    .optional()
    .messages({
      "array.max": "Expertise array cannot exceed 20 items",
    }),
  email: Joi.string()
    .trim()
    .email()
    .min(5)
    .max(100)
    .optional()
    .messages({
      "string.empty": "Email cannot be empty",
      "string.email": "Email must be a valid email address",
      "string.min": "Email must be at least 5 characters",
      "string.max": "Email cannot exceed 100 characters",
    }),
  educations: Joi.array()
    .items(
      Joi.object({
        degree: Joi.string()
          .trim()
          .min(2)
          .max(100)
          .required()
          .messages({
            "string.empty": "Degree is required",
            "string.min": "Degree must be at least 2 characters",
            "string.max": "Degree cannot exceed 100 characters",
            "any.required": "Degree is required",
          }),
        institution: Joi.string()
          .trim()
          .min(2)
          .max(100)
          .required()
          .messages({
            "string.empty": "Institution is required",
            "string.min": "Institution must be at least 2 characters",
            "string.max": "Institution cannot exceed 100 characters",
            "any.required": "Institution is required",
          }),
        year: Joi.string()
          .trim()
          .pattern(/^\d{4}$/)
          .required()
          .messages({
            "string.empty": "Year is required",
            "string.pattern.base": "Year must be a 4-digit number",
            "any.required": "Year is required",
          }),
      })
    )
    .min(0)
    .max(50)
    .optional()
    .messages({
      "array.max": "Educations array cannot exceed 50 items",
    }),
  publications: Joi.array()
    .items(
      Joi.object({
        title: Joi.string()
          .trim()
          .min(2)
          .max(100)
          .required()
          .messages({
            "string.empty": "Publication title is required",
            "string.min": "Publication title must be at least 2 characters",
            "string.max": "Publication title cannot exceed 100 characters",
            "any.required": "Publication title is required",
          }),
        year: Joi.string()
          .trim()
          .pattern(/^\d{4}$/)
          .required()
          .messages({
            "string.empty": "Publication year is required",
            "string.pattern.base": "Publication year must be a 4-digit number",
            "any.required": "Publication year is required",
          }),
        journal: Joi.string()
          .trim()
          .min(2)
          .max(100)
          .required()
          .messages({
            "string.empty": "Journal is required",
            "string.min": "Journal must be at least 2 characters",
            "string.max": "Journal cannot exceed 100 characters",
            "any.required": "Journal is required",
          }),
      })
    )
    .min(0)
    .max(50)
    .optional()
    .messages({
      "array.max": "Publications array cannot exceed 50 items",
    }),
  projects: Joi.array()
    .items(
      Joi.object({
        name: Joi.string()
          .trim()
          .min(2)
          .max(100)
          .required()
          .messages({
            "string.empty": "Project name is required",
            "string.min": "Project name must be at least 2 characters",
            "string.max": "Project name cannot exceed 100 characters",
            "any.required": "Project name is required",
          }),
        year: Joi.string()
          .trim()
          .pattern(/^\d{4}$/)
          .required()
          .messages({
            "string.empty": "Project year is required",
            "string.pattern.base": "Project year must be a 4-digit number",
            "any.required": "Project year is required",
          }),
        location: Joi.string()
          .trim()
          .min(2)
          .max(100)
          .required()
          .messages({
            "string.empty": "Project location is required",
            "string.min": "Project location must be at least 2 characters",
            "string.max": "Project location cannot exceed 100 characters",
            "any.required": "Project location is required",
          }),
      })
    )
    .min(0)
    .max(50)
    .optional()
    .messages({
      "array.max": "Projects array cannot exceed 50 items",
    }),
  categories: Joi.array()
    .items(Joi.string().hex().length(24))
    .min(0)
    .max(20)
    .optional()
    .messages({
      "string.hex": "Category must be a valid ObjectId",
      "string.length": "Category must be a valid ObjectId",
      "array.max": "Categories array cannot exceed 20 items",
    }),
});

module.exports = {
  teamMemberCreateValidator: handleValidation(createTeamMemberSchema),
  teamMemberUpdateValidator: handleValidation(updateTeamMemberSchema),
};