import { z } from "zod";

// Define the Zod schema for the job posting form
export const jobSchema = z.object({
  title: z.string().trim().min(1, "Job title is required").max(100, "Job title must be 100 characters or less"),
  department: z.string().trim().min(1, "Department is required").max(100, "Department must be 100 characters or less"),
  location: z.string().trim().min(1, "Location is required").max(100, "Location must be 100 characters or less"),
  jobType: z.enum(["fullTime", "partTime", "contract", "internship", "volunteer"], {
    errorMap: () => ({ message: "Invalid job type" }),
  }),
  salary: z.string().trim().min(1, "Salary range is required").max(50, "Salary range must be 50 characters or less"),
  deadline: z.string().refine(
    (date) => {
      const parsedDate = Date.parse(date);
      return !isNaN(parsedDate) && new Date(parsedDate) >= new Date();
    },
    { message: "Please provide a valid future date for the application deadline" }
  ),
  status: z.enum(["open", "closed"], {
    errorMap: () => ({ message: "Invalid status" }),
  }),
  isUrgent: z.boolean(),
  description: z.string().trim().min(1, "Job description is required").max(5000, "Description must be 5000 characters or less"),
  requirements: z
    .array(z.string().trim().min(1, "Requirement cannot be empty").max(500, "Requirement must be 500 characters or less"))
    .min(1, "At least one requirement is required"),
  responsibilities: z
    .array(z.string().trim().min(1, "Responsibility cannot be empty").max(500, "Responsibility must be 500 characters or less"))
    .min(1, "At least one responsibility is required"),
  benefits: z
    .array(z.string().trim().min(1, "Benefit cannot be empty").max(500, "Benefit must be 500 characters or less"))
    .min(1, "At least one benefit is required"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
phone: z
    .string()
    .trim()
    .min(7, "Phone number must be at least 7 characters")
    .max(20, "Phone number must be 20 characters or less")
    .regex(
      /^\+?[\d\s-()]{7,20}$/,
      "Phone number must be a valid format (e.g., +1234567890, (123) 456-7890, 123-456-7890)"
    ),
});

// TypeScript type inferred from the schema
export type JobFormData = z.infer<typeof jobSchema>;