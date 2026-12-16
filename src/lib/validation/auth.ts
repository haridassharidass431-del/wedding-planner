import { z } from "zod";

export const gmailOtpSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .refine(
      (val) => val.endsWith("@gmail.com") || val.endsWith("@googlemail.com"),
      {
        message: "HAVENTRA requires a verified Gmail address (@gmail.com).",
      }
    ),
  redirectTo: z.string().optional(),
});

export const mobileOtpRequestSchema = z.object({
  mobileNumber: z
    .string()
    .trim()
    .regex(
      /^(\+91)?[6-9]\d{9}$/,
      "Enter a valid 10-digit Indian mobile number (e.g. +919876543210)."
    ),
});
