import { z } from 'zod';

// Form data schema
export const contactFormSchema = z.object({
  name: z.string().trim().min(3, 'Name is required').max(100, 'Name must be 100 characters or less'),
  email: z.string().trim().email('Invalid email address').min(1, 'Email is required'),
  subject: z.string().trim().min(1, 'Subject is required').max(200, 'Subject must be 200 characters or less'),
  message: z.string().trim().min(1, 'Message is required').max(5000, 'Message must be 5000 characters or less'),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;