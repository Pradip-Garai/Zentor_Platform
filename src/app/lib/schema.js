import { z } from 'zod';

export const coverLetterSchema = z.object({
  companyName: z.string().min(1, { message: "Company name is required" }),
  jobTitle: z.string().min(1, { message: "Job title is required" }),
  jobDescription: z.string().min(10, { message: "Job description is required and should be at least 10 characters" })
});
