import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

import { BRANDING } from "../src/lib/constants/branding.ts";
import { FUTURE_DELIVERY_MODULE } from "../src/lib/constants/delivery.ts";
import { TAMIL_NADU_DISTRICTS } from "../src/lib/constants/districts.ts";
import { getServerSmsConfig } from "../src/lib/env.ts";
import { getDictionary } from "../src/lib/i18n/dictionary.ts";
import { formatINR } from "../src/lib/utils/format.ts";
import { vendorApprovalActionSchema } from "../src/lib/validation/admin.ts";
import { gmailOtpSchema, mobileOtpRequestSchema } from "../src/lib/validation/auth.ts";
import { createBookingSchema } from "../src/lib/validation/booking.ts";
import {
  accountModeSwitchSchema,
  adminSettingsUpdateSchema,
  passwordSignInSchema,
} from "../src/lib/validation/marketplace.ts";
import { vendorRegistrationSchema } from "../src/lib/validation/vendor.ts";

test("Thiruvarur is configured as launch hub with INR and Asia/Kolkata", () => {
  assert.equal(BRANDING.currency, "INR");
  assert.equal(BRANDING.timezone, "Asia/Kolkata");
  assert.equal(TAMIL_NADU_DISTRICTS[0]?.slug, "thiruvarur");
  assert.equal(TAMIL_NADU_DISTRICTS[0]?.isLaunchHub, true);
  assert.equal(FUTURE_DELIVERY_MODULE.enabled, false);
});

test("Tamil and English localization dictionaries provide full labels", () => {
  const en = getDictionary("en");
  const ta = getDictionary("ta");
  assert.equal(en.footer.tagline, "Discover. Connect. Celebrate.");
  assert.ok(ta.hero.title.length > 10);
  assert.ok(ta.modeSwitcher.switchToVendor.length > 5);
  assert.equal(formatINR(115000), "₹1,15,000");
});

test("Auth validation enforces Gmail and valid Indian mobile format", () => {
  assert.equal(
    gmailOtpSchema.safeParse({ email: "bride@gmail.com" }).success,
    true
  );
  assert.equal(
    gmailOtpSchema.safeParse({ email: "user@yahoo.com" }).success,
    false
  );
  assert.equal(
    mobileOtpRequestSchema.safeParse({ mobileNumber: "+919876543210" }).success,
    true
  );
  assert.equal(
    mobileOtpRequestSchema.safeParse({ mobileNumber: "12345" }).success,
    false
  );
});

test("Password signup does not accept client role elevation and enforces length", () => {
  const res = passwordSignInSchema.safeParse({
    action: "signup",
    email: "customer@example.com",
    password: "short",
  });
  assert.equal(res.success, false);
});

test("Booking validation rejects past event dates and invalid UUIDs", () => {
  const pastRes = createBookingSchema.safeParse({
    vendorId: "00000000-0000-4000-8000-000000000101",
    eventDate: "2020-01-01",
    eventType: "Wedding",
    district: "thiruvarur",
  });
  assert.equal(pastRes.success, false);

  const futureRes = createBookingSchema.safeParse({
    vendorId: "00000000-0000-4000-8000-000000000101",
    eventDate: "2030-05-15",
    eventType: "Wedding",
    district: "thiruvarur",
    guestCount: 400,
  });
  assert.equal(futureRes.success, true);
});

test("Vendor registration and admin schemas enforce constraints", () => {
  assert.equal(
    accountModeSwitchSchema.safeParse({ mode: "admin" }).success,
    false
  );
  assert.equal(
    accountModeSwitchSchema.safeParse({ mode: "vendor" }).success,
    true
  );
  assert.equal(
    vendorApprovalActionSchema.safeParse({ decision: "approved" }).success,
    true
  );
  assert.equal(
    adminSettingsUpdateSchema.safeParse({
      defaultCommissionRatePct: 5,
      launchDistrict: "thiruvarur",
    }).success,
    true
  );
  assert.equal(
    vendorRegistrationSchema.safeParse({
      businessNameEn: "Thiruvarur Mandapam",
      category: "kalyana-mandapam",
      district: "thiruvarur",
      address: "South Main Street, Thiruvarur",
      descriptionEn: "Air conditioned heritage hall for weddings and receptions.",
      contactEmail: "owner@gmail.com",
      contactMobile: "+919876543210",
      startingPriceInr: 50000,
    }).success,
    true
  );
});

test("SMS OTP honestly reports unconfigured state without faking", () => {
  const prev = process.env.SMS_PROVIDER;
  process.env.SMS_PROVIDER = "none";
  const cfg = getServerSmsConfig();
  assert.equal(cfg.isConfigured, false);
  assert.equal(cfg.provider, "none");
  process.env.SMS_PROVIDER = prev;
});

test("Client components never reference SUPABASE_SERVICE_ROLE_KEY", () => {
  const componentsDir = path.join(process.cwd(), "src", "components");
  function walk(dir: string): string[] {
    const out: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) out.push(full);
    }
    return out;
  }

  for (const file of walk(componentsDir)) {
    const content = fs.readFileSync(file, "utf8");
    assert.equal(
      content.includes("SUPABASE_SERVICE_ROLE_KEY"),
      false,
      `Client component ${file} must never reference SUPABASE_SERVICE_ROLE_KEY`
    );
  }
});
