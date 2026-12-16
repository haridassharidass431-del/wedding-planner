import { z } from "zod";

export const vendorRegistrationSchema = z.object({
  businessNameEn: z.string().trim().min(3).max(120),
  businessNameTa: z.string().trim().max(120).optional(),
  category: z.string().trim().min(2).max(80),
  district: z.string().trim().min(2).max(80),
  cityArea: z.string().trim().max(100).optional(),
  address: z.string().trim().min(5).max(300),
  descriptionEn: z.string().trim().min(20).max(2000),
  descriptionTa: z.string().trim().max(2000).optional(),
  contactEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email("Valid business Gmail is required.")
    .refine((v) => v.endsWith("@gmail.com"), {
      message: "Vendor contact email must be a verified Gmail address.",
    }),
  contactMobile: z
    .string()
    .trim()
    .regex(/^(\+91)?[6-9]\d{9}$/, "Valid 10-digit Indian mobile number required."),
  gstOrRegNumber: z.string().trim().max(40).optional(),
  startingPriceInr: z.number().int().min(500).max(50000000),
});
