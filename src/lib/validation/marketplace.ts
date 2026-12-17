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

export const vendorServiceUpdateSchema = z.object({
  serviceId: z.string().uuid("Invalid service ID."),
  priceInr: z.number().int().min(0).max(50000000).optional(),
  titleEn: z.string().trim().min(3).max(140).optional(),
  titleTa: z.string().trim().max(140).nullable().optional(),
  descriptionEn: z.string().trim().max(1000).nullable().optional(),
  descriptionTa: z.string().trim().max(1000).nullable().optional(),
  priceUnit: z
    .enum(["per_event", "per_day", "per_plate", "per_hour"])
    .optional(),
  isActive: z.boolean().optional(),
});

export const vendorPackageSchema = z.object({
  serviceId: z.string().uuid("Invalid service ID.").nullable().optional(),
  packageNameEn: z.string().trim().min(3).max(140),
  packageNameTa: z.string().trim().max(140).optional(),
  priceInr: z.number().int().min(0).max(50000000),
  inclusions: z.array(z.string().trim().min(1).max(160)).max(20).default([]),
  isActive: z.boolean().default(true),
});

export const vendorPackageUpdateSchema = z.object({
  packageId: z.string().uuid("Invalid package ID."),
  packageNameEn: z.string().trim().min(3).max(140).optional(),
  packageNameTa: z.string().trim().max(140).nullable().optional(),
  priceInr: z.number().int().min(0).max(50000000).optional(),
  inclusions: z.array(z.string().trim().min(1).max(160)).max(20).optional(),
  isActive: z.boolean().optional(),
});

export const vendorMediaRegisterSchema = z.object({
  mediaKind: z.enum(["photo", "reel"]),
  storagePath: z.string().trim().min(5).max(300),
  publicUrl: z.string().url().optional(),
  captionEn: z.string().trim().max(240).optional(),
  captionTa: z.string().trim().max(240).optional(),
  isCover: z.boolean().optional(),
});

export const vendorMediaUpdateSchema = z.object({
  mediaId: z.string().uuid("Invalid media ID."),
  captionEn: z.string().trim().max(240).nullable().optional(),
  captionTa: z.string().trim().max(240).nullable().optional(),
  isCover: z.boolean().optional(),
});

export const vendorVerificationRegisterSchema = z.object({
  documentType: z.enum([
    "gst_certificate",
    "pan_card",
    "aadhaar_masked",
    "trade_license",
    "venue_proof",
  ]),
  storagePath: z.string().trim().min(5).max(300),
  documentNumberMasked: z.string().trim().max(40).optional(),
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

export const adminStaffPermissionSchema = z.object({
  staffUserId: z.string().uuid("Invalid staff user ID."),
  canApproveVendors: z.boolean(),
  canManageCustomers: z.boolean(),
  canManageBookings: z.boolean(),
  canViewActivityLogs: z.boolean(),
  canManageStaff: z.boolean(),
});

export const adminTicketReplySchema = z.object({
  ticketId: z.string().uuid("Invalid ticket ID."),
  status: z.enum(["in_progress", "resolved", "closed"]),
  adminResponse: z.string().trim().min(2).max(1500),
});

export const adminAccountStatusSchema = z.object({
  userId: z.string().uuid("Invalid user ID."),
  isActive: z.boolean(),
});

export const adminMediaModerationSchema = z.object({
  decision: z.enum(["approved", "rejected"]),
  rejectionReason: z.string().trim().max(300).optional(),
});
