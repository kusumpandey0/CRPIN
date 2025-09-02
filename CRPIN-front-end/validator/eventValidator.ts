import { z } from "zod";

// Speaker schema
const speakerSchema = z.object({
  id: z.number().int().positive("Speaker ID must be a positive integer"),
  name: z.string().trim().min(1, "Speaker name is required").refine((val) => val.trim().length > 0, {
    message: "Speaker name cannot be only spaces",
  }),
  role: z.string().trim().min(1, "Speaker role is required").refine((val) => val.trim().length > 0, {
    message: "Speaker role cannot be only spaces",
  }),
  organization: z.string().trim().min(1, "Speaker organization is required").refine((val) => val.trim().length > 0, {
    message: "Speaker organization cannot be only spaces",
  }),
  bio: z.string().trim().min(1, "Speaker bio is required").refine((val) => val.trim().length > 0, {
    message: "Speaker bio cannot be only spaces",
  }),
});

// Tag schema
const tagSchema = z.object({
  id: z.number().int().positive("Tag ID must be a positive integer"),
  name: z.string().trim().min(1, "Tag name is required").refine((val) => val.trim().length > 0, {
    message: "Tag name cannot be only spaces",
  }),
});

// Main event form schema
const addEventSchema = z.object({
  formData: z.object({
    title: z.string().trim().min(1, "Event title is required").refine((val) => val.trim().length > 0, {
      message: "Event title cannot be only spaces",
    }),
    date: z.string().refine((val) => /^\d{4}-\d{2}-\d{2}$/.test(val) && !isNaN(Date.parse(val)), {
      message: "Start date must be a valid date in YYYY-MM-DD format",
    }), // Maps to `startDate` in FormData
    endDate: z.string().refine((val) => /^\d{4}-\d{2}-\d{2}$/.test(val) && !isNaN(Date.parse(val)), {
      message: "End date must be a valid date in YYYY-MM-DD format",
    }), // Maps to `endDate` in FormData
    time: z.string().trim().min(1, "Time is required").refine((val) => val.trim().length > 0, {
      message: "Time cannot be only spaces",
    }), // Maps to `duration` in FormData
    location: z.string().trim().min(1, "Location is required").refine((val) => val.trim().length > 0, {
      message: "Location cannot be only spaces",
    }), // Maps to `eventLocation` in FormData
    description: z.string().trim().min(1, "Short description is required").refine((val) => val.trim().length > 0, {
      message: "Short description is required",
    }), // Maps to `shortDescription` in FormData
    longDescription: z.string().trim().min(1, "Full description is required").refine((val) => val.trim().length > 0, {
      message: "Full description is required",
    }), // Maps to `longDescription` in FormData
    category: z.enum(["conference", "workshop", "seminar", "forum", "symposium", "webinar"], {
      errorMap: () => ({ message: "Category is required" }),
    }),
    status: z.enum(["pending", "published"], {
      errorMap: () => ({ message: "Status is required" }),
    }),
    organizers: z.string().trim().min(1, "Organizers is required").refine((val) => val.trim().length > 0, {
      message: "Organizers cannot be only spaces",
    }), // Maps to `organizer` in FormData
    capacity: z.string().trim().min(1, "Capacity is required").refine((val) => val.trim().length > 0, {
      message: "Capacity cannot be only spaces",
    }),
    price: z.string().trim().min(1, "Price is required").refine((val) => val.trim().length > 0, {
      message: "Price cannot be only spaces",
    }),
    sponsors: z.string().trim().min(1, "Sponsors is required").refine((val) => val.trim().length > 0, {
      message: "Sponsors cannot be only spaces",
    }),
    contact: z.string().trim().email("Invalid email address").refine((val) => val.trim().length > 0, {
      message: "Contact email cannot be only spaces",
    }),
    website: z.string().trim().url("Invalid URL").min(1, "Website is required").refine((val) => val.trim().length > 0, {
      message: "Website cannot be only spaces",
    }),
  }).refine(
    (data) => new Date(data.endDate) >= new Date(data.date),
    { message: "End date must be on or after start date", path: ["endDate"] }
  ),
  speakers: z.array(speakerSchema).min(1, "At least one speaker is required"),
  tags: z.array(tagSchema).min(1, "At least one tag is required"),
});

export type EventFormData = z.infer<typeof addEventSchema>;

export default addEventSchema;
