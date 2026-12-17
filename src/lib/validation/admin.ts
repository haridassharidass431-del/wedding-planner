import { z } from "zod";

export const vendorApprovalActionSchema = z.object({
  decision: z.enum(["approved", "rejected", "suspended"]),
  notes: z.string().trim().max(500).optional(),
  isFeatured: z.boolean().optional(),
});

export const adminVendorFeatureSchema = z.object({
  isFeatured: z.boolean(),
});

export const adminDocumentModerationSchema = z.object({
  verificationStatus: z.enum(["verified", "rejected"]),
  reviewerNotes: z.string().trim().max(300).optional(),
});

export const adminCategoryToggleSchema = z.object({
  kind: z.enum(["event", "service"]),
  id: z.string().uuid("Invalid category ID."),
  isActive: z.boolean(),
});

export const adminLocationCreateSchema = z.object({
  country: z.string().trim().min(2).max(60).default("India"),
  state: z.string().trim().min(2).max(80).default("Tamil Nadu"),
  districtSlug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  districtEn: z.string().trim().min(2).max(100),
  districtTa: z.string().trim().min(1).max(100),
  townEn: z.string().trim().min(2).max(100),
  townTa: z.string().trim().min(1).max(100),
  localityEn: z.string().trim().max(100).optional(),
  localityTa: z.string().trim().max(100).optional(),
  pinCode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian PIN code.")
    .optional()
    .or(z.literal("")),
});

export const adminLocationToggleSchema = z.object({
  id: z.string().uuid("Invalid location ID."),
  isActive: z.boolean(),
});

export const adminReviewModerateSchema = z.object({
  reviewId: z.string().uuid("Invalid review ID."),
  isPublished: z.boolean(),
  reason: z.string().trim().max(300).optional(),
});

export const adminAnnouncementSchema = z.object({
  audience: z.enum(["vendors", "customers", "all"]).default("vendors"),
  titleEn: z.string().trim().min(4).max(140),
  titleTa: z.string().trim().max(140).optional(),
  bodyEn: z.string().trim().min(10).max(1000),
  bodyTa: z.string().trim().max(1000).optional(),
});

export const adminFinanceActionSchema = z.discriminatedUnion("entity", [
  z.object({
    entity: z.literal("commission"),
    id: z.string().uuid("Invalid commission ID."),
    settlementStatus: z.enum(["pending", "settled", "waived"]),
  }),
  z.object({
    entity: z.literal("refund"),
    id: z.string().uuid("Invalid refund ID."),
    status: z.enum(["requested", "approved", "processed", "rejected"]),
  }),
  z.object({
    entity: z.literal("subscription"),
    id: z.string().uuid("Invalid subscription ID."),
    status: z.enum(["active", "expired", "cancelled"]),
    planCode: z.enum(["free_starter", "growth_pro", "featured_elite"]).optional(),
  }),
]);
