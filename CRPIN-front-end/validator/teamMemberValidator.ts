import { z } from "zod";

// Schema for education items
const educationSchema = z.object({
  degree: z
    .string()
    .trim()
    .min(1, "Degree is required")
    .max(100, "Degree must be 100 characters or less"),
  institution: z
    .string()
    .trim()
    .min(1, "Institution is required")
    .max(100, "Institution must be 100 characters or less"),
  year: z
    .string()
    .trim()
    .min(1, "Year is required")
    .regex(/^\d{4}$/, "Year must be a valid 4-digit year (e.g., 2020)"),
});

// Schema for publication items
const publicationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Publication title is required")
    .max(200, "Publication title must be 200 characters or less"),
  journal: z
    .string()
    .trim()
    .min(1, "Journal is required")
    .max(100, "Journal must be 100 characters or less"),
  year: z
    .string()
    .trim()
    .min(1, "Year is required")
    .regex(/^\d{4}$/, "Year must be a valid 4-digit year (e.g., 2022)"),
});

// Schema for project items
const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Project name is required")
    .max(100, "Project name must be 100 characters or less"),
  location: z
    .string()
    .trim()
    .min(1, "Project location is required")
    .max(100, "Project location must be 100 characters or less"),
  year: z
    .string()
    .trim()
    .min(1, "Year is required")
    .regex(/^(?:\d{4}|\d{4}-\d{4})$/, "Year must be a 4-digit year or range (e.g., 2020 or 2020-2022)"),
});

// Main team member schema
export const teamMemberSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .max(100, "Full name must be 100 characters or less"),
  role: z
    .string()
    .trim()
    .min(1, "Role is required")
    .max(100, "Role must be 100 characters or less"),
  category: z.enum(["leadership", "researchers", "staff", "advisors"], {
    errorMap: () => ({ message: "Category must be one of leadership, researchers, staff, or advisors" }),
  }),
  shortBio: z
    .string()
    .trim()
    .min(1, "Short bio is required")
    .max(200, "Short bio must be 200 characters or less"),
  fullBio: z
    .string()
    .trim()
    .min(1, "Full bio is required")
    .max(2000, "Full bio must be 2000 characters or less"),
  image: z
    .instanceof(File, { message: "Image must be a file" })
    .refine(
      (file) => !file || file.size <= 5 * 1024 * 1024,
      "Image must be 5MB or less"
    )
    .refine(
      (file) => !file || ["image/jpeg", "image/png", "image/gif"].includes(file.type),
      "Image must be JPEG, PNG, or GIF"
    )
    .nullable()
    .optional(),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Invalid email address"),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number must be at least 7 characters")
    .max(20, "Phone number must be 20 characters or less")
    .regex(
      /^\+?[\d\s-()]{7,20}$/,
      "Phone number must be a valid format (e.g., +1234567890, (123) 456-7890, 123-456-7890)"
    ),
  twitter: z
    .string()
    .trim()
    .url("Twitter URL must be a valid URL")
    .optional()
    .or(z.literal("")),
  linkedin: z
    .string()
    .trim()
    .url("LinkedIn URL must be a valid URL")
    .optional()
    .or(z.literal("")),
  location: z
    .string()
    .trim()
    .min(1, "Location is required")
    .max(100, "Location must be 100 characters or less"),
  expertise: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Expertise cannot be empty")
        .max(50, "Expertise must be 50 characters or less")
    )
    .optional(),
  education: z.array(educationSchema).optional(),
  publications: z.array(publicationSchema).optional(),
  projects: z.array(projectSchema).optional(),
});

// TypeScript type for form data
export type teamMemberFormData = z.infer<typeof teamMemberSchema>;