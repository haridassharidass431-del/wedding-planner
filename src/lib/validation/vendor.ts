import { z } from "zod";

const googleMapsUrlSchema = z
  .string()
  .trim()
  .url("Enter a valid Google Maps link.")
  .refine(
    (u) =>
      u.includes("google.com/maps") ||
      u.includes("maps.google.") ||
      u.includes("maps.app.goo.gl"),
    { message: "Use a valid Google Maps share URL." }
  )
  .optional()
  .or(z.literal(""));

const pinCodeSchema = z
  .string()
  .trim()
  .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian PIN code.")
  .optional()
  .or(z.literal(""));

const gmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Valid business Gmail is required.")
  .refine((v) => v.endsWith("@gmail.com"), {
    message: "Vendor contact email must be a verified Gmail address.",
  });

const mobileSchema = z
  .string()
  .trim()
  .regex(/^(\+91)?[6-9]\d{9}$/, "Valid 10-digit Indian mobile number required.");

export const vendorRegistrationSchema = z.object({
  ownerFullName: z.string().trim().min(2).max(100).optional(),
  businessNameEn: z.string().trim().min(3).max(120),
  businessNameTa: z.string().trim().max(120).optional(),
  category: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80).default("Tamil Nadu"),
  district: z.string().trim().min(2).max(80),
  townCity: z.string().trim().max(100).optional(),
  locality: z.string().trim().max(100).optional(),
  pinCode: pinCodeSchema,
  cityArea: z.string().trim().max(100).optional(),
  address: z.string().trim().min(5).max(300),
  googleMapsUrl: googleMapsUrlSchema,
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  capacitySeating: z.number().int().min(10).max(20000).nullable().optional(),
  capacityDining: z.number().int().min(10).max(10000).nullable().optional(),
  facilities: z.array(z.string()).max(20).optional(),
  serviceDistricts: z.array(z.string()).max(40).optional(),
  descriptionEn: z.string().trim().min(20).max(2000),
  descriptionTa: z.string().trim().max(2000).optional(),
  contactEmail: gmailSchema,
  contactMobile: mobileSchema,
  gstOrRegNumber: z.string().trim().max(40).optional(),
  startingPriceInr: z.number().int().min(500).max(50000000),
});

export const vendorProfileUpdateSchema = z.object({
  ownerFullName: z.string().trim().min(2).max(100).optional(),
  avatarUrl: z.string().trim().url().nullable().optional(),
  businessNameEn: z.string().trim().min(3).max(120),
  businessNameTa: z.string().trim().max(120).optional().or(z.literal("")),
  category: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80).default("Tamil Nadu"),
  district: z.string().trim().min(2).max(80),
  townCity: z.string().trim().max(100).optional().or(z.literal("")),
  locality: z.string().trim().max(100).optional().or(z.literal("")),
  pinCode: pinCodeSchema,
  cityArea: z.string().trim().max(100).optional().or(z.literal("")),
  address: z.string().trim().min(5).max(300),
  googleMapsUrl: googleMapsUrlSchema,
  capacitySeating: z.number().int().min(10).max(20000).nullable().optional(),
  capacityDining: z.number().int().min(10).max(10000).nullable().optional(),
  facilities: z.array(z.string()).max(20).optional(),
  serviceDistricts: z.array(z.string()).max(40).optional(),
  descriptionEn: z.string().trim().min(20).max(2000),
  descriptionTa: z.string().trim().max(2000).optional().or(z.literal("")),
  contactEmail: gmailSchema,
  contactMobile: mobileSchema,
  gstOrRegNumber: z.string().trim().max(40).optional().or(z.literal("")),
  startingPriceInr: z.number().int().min(500).max(50000000),
});
