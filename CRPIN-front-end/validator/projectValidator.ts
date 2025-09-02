import { z } from "zod";

// Define the Zod schema for the project creation form
export const projectSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Project title is required")
    .max(100, "Project title must be 100 characters or less"),
  slug: z
    .string()
    .trim()
    .max(100, "Slug must be 100 characters or less")
    .optional()
    .transform((val) => {
      if (!val || val.trim() === "") {
        return undefined; // Allow backend or frontend to generate slug
      }
      return val
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");
    }),
  shortDescription: z
    .string()
    .trim()
    .min(1, "Short description is required")
    .max(500, "Short description must be 500 characters or less"),
  fullDescription: z
    .string()
    .trim()
    .min(1, "Full description is required")
    .max(5000, "Full description must be 5000 characters or less"),
  categories: z
    .string()
    .trim()
    .max(200, "Categories must be 200 characters or less")
    .optional(),
  status: z
    .enum(["Active", "Completed", "Planning", "On Hold"], {
      errorMap: () => ({ message: "Invalid status" }),
    }),
  timeline: z
    .string()
    .trim()
    .max(100, "Timeline must be 100 characters or less")
    .optional(),
  address: z
    .string()
    .trim()
    .max(200, "Location must be 200 characters or less")
    .optional(),
  budget: z
    .string()
    .trim()
    .max(100, "Budget must be 100 characters or less")
    .optional(),
  isFeatured: z
    .boolean(),
  background: z
    .string()
    .trim()
    .max(2000, "Background must be 2000 characters or less")
    .optional(),
  methodology: z
    .string()
    .trim()
    .max(2000, "Methodology must be 2000 characters or less")
    .optional(),
  beneficiaries: z
    .string()
    .trim()
    .max(2000, "Beneficiaries must be 2000 characters or less")
    .optional(),
  impact: z
    .string()
    .trim()
    .max(2000, "Impact must be 2000 characters or less")
    .optional(),
  projectGoals: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Goal cannot be empty")
        .max(500, "Goal must be 500 characters or less")
    )
    .optional(),
  projectObjectives: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Objective cannot be empty")
        .max(500, "Objective must be 500 characters or less")
    )
    .optional(),
  successMetrics: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Metric cannot be empty")
        .max(500, "Metric must be 500 characters or less")
    )
    .optional(),

  relatedResources: z
    .array(
      z.object({
        title: z
          .string()
          .trim()
          .min(1, "Resource title is required")
          .max(100, "Resource title must be 100 characters or less"),
        url: z
          .string()
          .trim()
          .url("Invalid URL format")
          .max(200, "URL must be 200 characters or less"),
      })
    )
    .optional(),
  upcomingEvents: z
    .array(
      z.object({
        title: z
          .string()
          .trim()
          .min(1, "Event title is required")
          .max(100, "Event title must be 100 characters or less"),
        date: z
          .string()
          .trim()
          .min(1, "Event date is required")
          .refine(
            (date) => {
              const parsedDate = Date.parse(date);
              return !isNaN(parsedDate);
            },
            { message: "Invalid date format" }
          ),
      })
    )
    .optional(),
  imageFile: z
    .instanceof(File)
    .optional().nullable()
    .refine(
      (file) =>
        !file || ["image/png", "image/jpeg", "image/jpg"].includes(file.type),
      "Image must be a PNG, JPEG, or JPG file"
    )
    .refine(
      (file) => !file || file.size <= 5 * 1024 * 1024,
      "Image file size must be less than 5MB"
    ),
});

// TypeScript type inferred from the schema
export type ProjectFormData = z.infer<typeof projectSchema>;
