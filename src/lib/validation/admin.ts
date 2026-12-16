import { z } from "zod";

export const vendorApprovalActionSchema = z.object({
  decision: z.enum(["approved", "rejected", "suspended"]),
  notes: z.string().trim().max(500).optional(),
  isFeatured: z.boolean().optional(),
});
