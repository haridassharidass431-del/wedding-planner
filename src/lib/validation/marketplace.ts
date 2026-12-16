import { z } from "zod";

export const passwordSignInSchema = z.object({
  action: z.enum(["signin", "signup"]),
  email: z.string().trim().toLowerCase().email("Valid email address is required."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
  fullName: z.string().trim().min(2).max(100).optional(),
  district: z.string().trim().max(80).optional(),
});

export const accountModeSwitchSchema = z.object({
  mode: z.enum(["customer", "vendor"]),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  district: z.string().trim().min(2).max(80),
  preferredLanguage: z.enum(["en", "ta"]),
  preferredEventType: z.string().trim().max(80).optional(),
  city: z.string().trim().max(100).optional(),
  savedBudgetInr: z.number().int().min(0).max(50000000).nullable().optional(),
});

export const favoriteToggleSchema = z.object({
  vendorId: z.string().uuid("Invalid vendor ID."),
});

export const reviewSubmitSchema = z.object({
  bookingId: z.string().uuid("Invalid booking ID."),
  vendorId: z.string().uuid("Invalid vendor ID."),
  rating: z.number().int().min(1).max(5),
  commentEn: z.string().trim().min(5).max(1000),
  commentTa: z.string().trim().max(1000).optional(),
});

export const reviewReplySchema = z.object({
  reviewId: z.string().uuid("Invalid review ID."),
  vendorReply: z.string().trim().min(2).max(1000),
});

export const supportTicketSchema = z.object({
  roleContext: z.enum(["customer", "vendor"]).default("customer"),
  subject: z.string().trim().min(4).max(140),
  message: z.string().trim().min(10).max(2000),
});

export const vendorServiceSchema = z.object({
  titleEn: z.string().trim().min(3).max(140),
  titleTa: z.string().trim().max(140).optional(),
  descriptionEn: z.string().trim().max(1000).optional(),
  descriptionTa: z.string().trim().max(1000).optional(),
  priceInr: z.number().int().min(0).max(50000000),
  priceUnit: z.enum(["per_event", "per_day", "per_plate", "per_hour"]).default("per_event"),
  capacityMin: z.number().int().min(0).max(50000).nullable().optional(),
  capacityMax: z.number().int().min(0).max(50000).nullable().optional(),
});

export const vendorAvailabilitySchema = z.object({
  availableDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD."),
  status: z.enum(["available", "blocked"]),
  note: z.string().trim().max(240).optional(),
});

export const adminSettingsUpdateSchema = z.object({
  defaultCommissionRatePct: z.number().min(0).max(50),
  launchDistrict: z.string().trim().min(2).max(80),
});

export const adminCategorySchema = z.object({
  kind: z.enum(["event", "service"]),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  nameEn: z.string().trim().min(2).max(100),
  nameTa: z.string().trim().min(2).max(100),
});
