const Joi = require("joi");
const { handleValidation } = require("../utils/validationHandler");

// Joi schema for event creation validation
const eventCreationSchema = Joi.object({
  title: Joi.string().trim().min(3).required().messages({
    "string.base": "Title must be a string",
    "string.min": "Title must be at least 3 characters long",
    "any.required": "Title is required",
  }),
  categories: Joi.string().min(1).optional().messages({
    "array.base": "Categories must be an array",
  }),
   
    eventLocation: Joi.string().trim().min(3).required().messages({
    "string.base": "Event location must be a string",
    "string.min": "Event location must be at least 3 characters long",
    "any.required": "Event location is required",
  }),
  duration: Joi.string().trim().required().messages({
    "string.base": "Time must be a string",
    "any.required": "Time is required",
  }),
  shortDescription: Joi.string().trim().min(10).required().messages({
    "string.base": "Short description must be a string",
    "string.min": "Short description must be at least 10 characters long",
    "any.required": "Short description is required",
  }),
  longDescription: Joi.string().trim().min(20).required().messages({
    "string.base": "Long description must be a string",
    "string.min": "Long description must be at least 20 characters long",
    "any.required": "Long description is required",
  }),
   capacity: Joi.string().trim().required().messages({
    "string.base": "Capacity must be a string",
    "any.required": "Capacity is required",
  }),
 

  approvalStatus: Joi.string()
    .valid( "published", "rejected")
    .default("published")
    .messages({
      "string.base": "Approval status must be a string",
      "any.only":
        "Approval status must be one of  'published', or 'rejected'",
    }),
  eventStatus: Joi.string()
    .valid("upcoming", "planning", "past")
    .default("planning")
    .messages({
      "string.base": "Event status must be a string",
      "any.only":
        "Event status must be one of 'upcoming', 'planning', or 'past'",
    }),
  registrationStatus: Joi.string()
    .valid("open", "closed")
    .default("open")
    .messages({
      "string.base": "Registration status must be a string",
      "any.only": "Registration status must be one of 'open' or 'closed'",
    }),

  
  price: Joi.string().trim().required().messages({
    "string.base": "Price must be a string",
    "any.required": "Price is required",
  }),
  contact: Joi.string().trim().optional().messages({
    "string.base": "Contact must be a string",
  }),

  organizer: Joi.string().trim().required().messages({
    "string.base": "Organizer must be a string",
    "any.required": "Organizer is required",
  }),
  website: Joi.string().trim().required().messages({
    "string.base": "Website must be a string",
    "any.required": "Website is required",
  }),
});

// Joi schema for event update validation
const eventUpdateSchema = Joi.object({
  title: Joi.string().trim().min(3).messages({
    "string.base": "Title must be a string",
    "string.min": "Title must be at least 3 characters long",
  }),
  shortDescription: Joi.string().trim().min(10).messages({
    "string.base": "Short description must be a string",
    "string.min": "Short description must be at least 10 characters long",
  }),
  longDescription: Joi.string().trim().min(20).messages({
    "string.base": "Long description must be a string",
    "string.min": "Long description must be at least 20 characters long",
  }),
  eventDate: Joi.object({
    start: Joi.date().iso().required().messages({
      "date.base": "Start date must be a valid date",
      "date.iso": "Start date must be in ISO format",
      "any.required": "Start date is required if eventDate is provided",
    }),
    end: Joi.date().iso().required().greater(Joi.ref("start")).messages({
      "date.base": "End date must be a valid date",
      "date.iso": "End date must be in ISO format",
      "any.required": "End date is required if eventDate is provided",
      "date.greater": "End date must be after the start date",
    }),
  }).optional(),
  eventLocation: Joi.string().trim().min(3).messages({
    "string.base": "Event location must be a string",
    "string.min": "Event location must be at least 3 characters long",
  }),
  approvalStatus: Joi.string()
    .valid("draft", "published", "rejected")
    .messages({
      "string.base": "Approval status must be a string",
      "any.only":
        "Approval status must be one of 'draft', 'published', or 'rejected'",
    }),
  eventStatus: Joi.string().valid("upcoming", "planning", "past").messages({
    "string.base": "Event status must be a string",
    "any.only": "Event status must be one of 'upcoming', 'planning', or 'past'",
  }),
  registrationStatus: Joi.string().valid("open", "closed").messages({
    "string.base": "Registration status must be a string",
    "any.only": "Registration status must be one of 'open' or 'closed'",
  }),
  eventRegistrations: Joi.array()
    .items(Joi.string().hex().length(24))
    .optional()
    .messages({
      "array.base": "Event registrations must be an array",
      "string.hex": "Each event registration ID must be a valid ObjectId",
      "string.length": "Each event registration ID must be 24 characters long",
    }),
  categories: Joi.array().items(Joi.string()).min(1).optional().messages({
    "array.base": "Categories must be an array",
  }),
  tags: Joi.array().items(Joi.string()).min(1).optional().messages({
    "array.base": "Tags must be an array",
  }),
  capacity: Joi.string().trim().messages({
    "string.base": "Capacity must be a string",
  }),
  duration: Joi.string().trim().messages({
    "string.base": "Duration must be a string",
  }),
  price: Joi.string().trim().messages({
    "string.base": "Price must be a string",
  }),
  contact: Joi.string().trim().optional().messages({
    "string.base": "Contact must be a string",
  }),
 
  speakers: Joi.object({
    newMembers: Joi.array()
      .items(
        Joi.object({
          name: Joi.string().trim().required().messages({
            "string.base": "Speaker name must be a string",
            "any.required": "Speaker name is required",
          }),
          role: Joi.string().trim().required().messages({
            "string.base": "Speaker role must be a string",
            "any.required": "Speaker role is required",
          }),
          organization: Joi.string().trim().optional().messages({
            "string.base": "Speaker organization must be a string",
          }),
          bio: Joi.string().trim().optional().messages({
            "string.base": "Speaker bio must be a string",
          }),
        })
      )
      .optional()
      .messages({
        "array.base": "Speakers newMembers must be an array",
      }),
    members: Joi.array()
      .items(Joi.string().hex().length(24))
      .optional()
      .messages({
        "array.base": "Speakers members must be an array",
        "string.hex": "Each member ID must be a valid ObjectId",
        "string.length": "Each member ID must be 24 characters long",
      }),
  })
    .optional()
    .messages({
      "object.base": "Speakers must be an object",
    }),
  imageUrl: Joi.string().trim().optional().messages({
    "string.base": "Image URL must be a string",
  }),
  organizer: Joi.string().trim().messages({
    "string.base": "Organizer must be a string",
  }),
  website: Joi.string().trim().messages({
    "string.base": "Website must be a string",
  }),
});

module.exports = {
  validateEventCreation: handleValidation(eventCreationSchema),
  validateEventUpdate: handleValidation(eventUpdateSchema),
};
