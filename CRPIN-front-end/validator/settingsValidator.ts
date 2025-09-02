import { z } from "zod";

// Define the Zod schema for the settings form
export const settingsSchema = z.object({
  siteName: z
    .string()
    .trim()
    .min(1, "Site name is required")
    .max(100, "Site name must be 100 characters or less"),
  siteDescription: z
    .string()
    .trim()
    .min(1, "Site description is required")
    .max(500, "Site description must be 500 characters or less"),
  contactEmail: z
    .string()
    .trim()
    .email("Invalid email address")
    .max(100, "Contact email must be 100 characters or less"),
  contactPhone: z
    .string()
    .trim()
    .min(1, "Contact phone is required")
    .max(20, "Contact phone must be 20 characters or less")
    .refine(
      (val) => /^\+?[\d\s()-]{7,20}$/.test(val),
      "Invalid phone number format (e.g., +1 (202) 555-0123)"
    ),
  address: z
    .string()
    .trim()
    .min(1, "Address is required")
    .max(200, "Address must be 200 characters or less"),
  socialSettings: z
    .array(
      z.object({
        name: z
          .string()
          .trim()
          .min(1, "Platform name is required")
          .max(50, "Platform name must be 50 characters or less"),
        link: z
          .string()
          .trim()
          .url("Invalid URL format")
          .max(200, "Profile link must be 200 characters or less"),
      })
    )
    .min(1, "At least one social media profile is required"),
});

// TypeScript type inferred from the schema
export type SettingsFormData = z.infer<typeof settingsSchema>;