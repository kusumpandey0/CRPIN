import { z } from "zod";

// Define the Zod schema for the publication creation form
export const publicationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Publication title is required")
    .max(200, "Publication title must be 200 characters or less"),
  types: z
    .enum(["research paper", "policy brief", "white paper", "report", "case study"], {
      errorMap: () => ({ message: "Invalid publication type" }),
    }),
  category: z
    .string()
    .trim()
    .min(1, "Category is required")
    .max(100, "Category must be 100 characters or less"),
  authors: z
    .string()
    .trim()
    .min(1, "Authors are required")
    .max(500, "Authors must be 500 characters or less"),
  abstract: z
    .string()
    .trim()
    .min(1, "Abstract is required")
    .max(2000, "Abstract must be 2000 characters or less"),
  introduction: z
    .string()
    .trim()
    .max(10000, "Introduction must be 10000 characters or less")
    .optional(),
  methodology: z
    .string()
    .trim()
    .max(10000, "Methodology must be 10000 characters or less")
    .optional(),
  findings: z
    .string()
    .trim()
    .max(10000, "Findings must be 10000 characters or less")
    .optional(),
  discussion: z
    .string()
    .trim()
    .max(10000, "Discussion must be 10000 characters or less")
    .optional(),
  conclusion: z
    .string()
    .trim()
    .max(10000, "Conclusion must be 10000 characters or less")
    .optional(),
  pdfUrl: z
    .string()
    .trim()
    .url("Invalid URL format")
    .max(200, "PDF URL must be 200 characters or less")
    .optional()
    .or(z.literal("")),
  doi: z
    .string()
    .trim()
    .max(100, "DOI must be 100 characters or less")
    .optional()
    .refine(
      (val) => !val || /^10\.\d{4,9}\/[-._;()/:A-Z0-9]+$/i.test(val),
      "Invalid DOI format (e.g., 10.1000/xyz123)"
    ),
  journal: z
    .string()
    .trim()
    .max(200, "Journal name must be 200 characters or less")
    .optional(),
  volume: z
    .string()
    .trim()
    .max(50, "Volume must be 50 characters or less")
    .optional(),
  issue: z
    .string()
    .trim()
    .max(50, "Issue must be 50 characters or less")
    .optional(),
  pages: z
    .string()
    .trim()
    .max(50, "Pages must be 50 characters or less")
    .optional()
    .refine(
      (val) => !val || /^\d+-\d+$/.test(val) || /^\d+$/.test(val),
      "Pages must be a single number or range (e.g., 123 or 123-145)"
    ),
  publisher: z
    .string()
    .trim()
    .max(200, "Publisher must be 200 characters or less")
    .optional(),
  keywords: z
    .string()
    .trim()
    .max(500, "Keywords must be 500 characters or less")
    .optional(),
  references: z
    .array(
      z.object({
        name: z
          .string()
          .trim()
          .min(1, "Reference cannot be empty")
          .max(1000, "Reference must be 1000 characters or less"),
      })
    )
    .optional(),
  tags: z
    .array(
      z.object({
        name: z
          .string()
          .trim()
          .min(1, "Tag cannot be empty")
          .max(50, "Tag must be 50 characters or less"),
      })
    )
    .optional(),
});

// TypeScript type inferred from the schema
export type PublicationFormData = z.infer<typeof publicationSchema>;