import { z } from "zod";

// Define the Zod schema for the partner form (used for both adding and editing partners)
 const partnerSchemaBase = z.object({
  organizationName: z
    .string()
    .trim()
    .min(1, "Organization name is required")
    .max(100, "Organization name must be 100 characters or less"),
  logoURL: z
    .instanceof(File,{ message: "Image must be a valid file" })
    .refine(
      (file) => ["image/png", "image/jpeg", "image/jpg"].includes(file.type),
      "Logo must be a PNG, JPEG, or JPG file"
    )
    .refine(
      (file) => file.size <= 5 * 1024 * 1024,
      "Logo file size must be less than 5MB"
    ),
  websiteURL: z
    .string()
    .trim()
    .url("Invalid URL format")
    .max(200, "Website URL must be 200 characters or less")
    .optional()
    .or(z.literal("")),
    isEdit: z.boolean(), // Flag to determine add or edit mode
});
export const ImageFileSchema = z
  .instanceof(File, { message: "Image must be a valid file" })
  .refine((file) => file.size <= 5 * 1024 * 1024, "Image size must not exceed 5MB")
  .refine(
    (file) => ["image/jpeg", "image/png", "image/gif"].includes(file.type),
    "Image must be a JPEG, PNG, or GIF"
  );

  export const partnerSchema = partnerSchemaBase.extend({
    logoURL: z.union([
      ImageFileSchema,
      z.string().optional(), // Allow string URL for edit mode
      z.null(), // Allow null for edit mode
    ]),
  }).superRefine((data, ctx) => {
    // Conditional validation: image is required when adding (isEdit = false)
    if (!data.isEdit) {
      if (!data.logoURL || !(data.logoURL instanceof File)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["logoURL"],
          message: "Image is required when creating a new opportunity",
        });
      }
    }
  });
// TypeScript type inferred from the schema
export type PartnerFormData = z.infer<typeof partnerSchema>;