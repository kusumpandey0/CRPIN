import { z } from "zod";

// Define allowed file types and max size (5MB)
const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes

// Schema for volunteer application form
export const volunteerApplicationSchema = z.object({
  name: z.string().min(1, "Full name is required").trim(),
  email: z.string().email("Invalid email address").trim(),
  phone: z.string().optional().refine(
    (value) => !value || /^[0-9+\-\(\) ]{7,15}$/.test(value),
    "Invalid phone number format"
  ),
  resume: z.instanceof(File, { message: "Resume is required" }).refine(
    (file) => ALLOWED_FILE_TYPES.includes(file.type),
    "Resume must be a PDF, DOC, or DOCX file"
  ).refine(
    (file) => file.size <= MAX_FILE_SIZE,
    "Resume must be less than 5MB"
  ),
  experience: z.string().min(1, "Relevant experience is required").trim(),
  motivation: z.string().min(1, "Motivation statement is required").trim(),
  availability: z.string().min(1, "Availability is required").trim(),
  heardFrom: z.enum(["website", "social-media", "friend", "other"], {
    errorMap: () => ({ message: "Please select how you heard about us" }),
  }),
  agreeToTerms: z.literal(true, {
    errorMap: () => ({ message: "You must agree to the terms and conditions" }),
  }),
});

// Type for form data
export type VolunteerApplicationFormData = z.infer<typeof volunteerApplicationSchema>;