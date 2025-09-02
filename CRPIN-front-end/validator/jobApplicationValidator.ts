import { z } from "zod";

// Define allowed file types and max size (5MB)
const ALLOWED_FILE_TYPES = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes

// Schema for job application form
export const jobApplicationSchema = z.object({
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
  coverLetter: z.instanceof(File).optional().refine(
    (file) => !file || ALLOWED_FILE_TYPES.includes(file.type),
    "Cover letter must be a PDF, DOC, or DOCX file"
  ).refine(
    (file) => !file || file.size <= MAX_FILE_SIZE,
    "Cover letter must be less than 5MB"
  ),
  experience: z.string().min(1, "Relevant experience is required").trim(),
  linkedin: z.string().optional().refine(
    (value) => !value || /^https?:\/\/(www\.)?linkedin\.com\/.*$/.test(value),
    "Invalid LinkedIn URL"
  ),
  heardFrom: z.enum(["website", "linkedin", "indeed", "referral", "other"], {
    errorMap: () => ({ message: "Please select how you heard about us" }),
  }),
  agreeToTerms: z.literal(true, {
    errorMap: () => ({ message: "You must agree to the terms and conditions" }),
  }),
});

// Type for form data
export type JobApplicationFormData = z.infer<typeof jobApplicationSchema>;