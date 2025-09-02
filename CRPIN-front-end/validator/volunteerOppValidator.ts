import { z } from "zod";

// Base schema for common fields
const VolunteerOppSchemaBase = z.object({
  title: z.string().trim().min(1, "Title is required").transform((val) => val.trim()),
  category: z.string().trim().min(1, "Category is required"),
  commitment: z.string().trim().min(1, "Time commitment is required").transform((val) => val.trim()),
  duration: z.string().trim().min(1, "Duration is required").transform((val) => val.trim()),
  location: z.string().trim().min(1, "Location is required"),
  deadline: z
    .string()
    .trim()
    .min(1, "Application deadline is required")
    .refine((val) => !isNaN(Date.parse(val)), "Invalid date format"),
  status: z.string().trim().min(1, "Status is required"),
  description: z.string().trim().min(1, "Description is required").transform((val) => val.trim()),
  isUrgent: z.boolean(),
  responsibilities: z
    .array(z.string().trim().min(1, "Responsibility cannot be empty").transform((val) => val.trim()))
    .min(1, "At least one responsibility is required"),
  qualifications: z
    .array(z.string().trim().min(1, "Qualification cannot be empty").transform((val) => val.trim()))
    .min(1, "At least one qualification is required"),
  benefits: z
    .array(z.string().trim().min(1, "Benefit cannot be empty").transform((val) => val.trim()))
    .min(1, "At least one benefit is required"),
  featured: z.boolean().optional(),
  applications: z.array(z.any()).optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  isEdit: z.boolean(), // Flag to determine add or edit mode
});

// Image validation for File
export const ImageFileSchema = z
  .instanceof(File, { message: "Image must be a valid file" })
  .refine((file) => file.size <= 5 * 1024 * 1024, "Image size must not exceed 5MB")
  .refine(
    (file) => ["image/jpeg", "image/png", "image/gif"].includes(file.type),
    "Image must be a JPEG, PNG, or GIF"
  );

// Combined schema with conditional image validation
export const VolunteerOppSchema = VolunteerOppSchemaBase.extend({
  image: z.union([
    ImageFileSchema,
    z.string().optional(), // Allow string URL for edit mode
    z.null(), // Allow null for edit mode
  ]),
}).superRefine((data, ctx) => {
  // Conditional validation: image is required when adding (isEdit = false)
  if (!data.isEdit) {
    if (!data.image || !(data.image instanceof File)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["image"],
        message: "Image is required when creating a new opportunity",
      });
    }
  }
});

// Type for form data
export type VolunteerOppFormData = z.infer<typeof VolunteerOppSchema>;