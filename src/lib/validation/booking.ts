import { z } from "zod";

export const createBookingSchema = z.object({
  vendorId: z.string().uuid("Invalid vendor identifier."),
  serviceId: z.string().uuid("Invalid service identifier.").nullable().optional(),
  packageId: z.string().uuid("Invalid package identifier.").nullable().optional(),
  eventDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Event date must be YYYY-MM-DD.")
    .refine((dateStr) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return new Date(dateStr) >= today;
    }, "Event date cannot be in the past."),
  eventTimeSlot: z.string().trim().max(60).optional(),
  eventType: z.string().trim().min(2).max(80),
  district: z.string().trim().min(2).max(80),
  venueAddress: z.string().trim().max(300).optional(),
  guestCount: z.number().int().positive().max(25000).nullable().optional(),
  customerNotes: z.string().trim().max(1000).optional(),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(["pending", "accepted", "rejected", "cancelled", "completed"]),
  vendorNotes: z.string().trim().max(1000).optional(),
  cancellationReason: z.string().trim().max(500).optional(),
});
