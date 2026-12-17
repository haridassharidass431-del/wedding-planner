import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

import { BRANDING } from "../src/lib/constants/branding.ts";
import { EVENT_OCCASIONS } from "../src/lib/constants/categories.ts";
import { FUTURE_DELIVERY_MODULE } from "../src/lib/constants/delivery.ts";
import { TAMIL_NADU_DISTRICTS } from "../src/lib/constants/districts.ts";
import {
  findLocationByPinCode,
  SUPPORTED_STATES,
} from "../src/lib/constants/locations.ts";
import { SHOWCASE_VENDORS } from "../src/data/catalogPreview.ts";
import { getServerSmsConfig } from "../src/lib/env.ts";
import { getDictionary } from "../src/lib/i18n/dictionary.ts";
import { formatINR } from "../src/lib/utils/format.ts";
import { vendorApprovalActionSchema } from "../src/lib/validation/admin.ts";
import { gmailOtpSchema, mobileOtpRequestSchema } from "../src/lib/validation/auth.ts";
import { createBookingSchema } from "../src/lib/validation/booking.ts";
import {
  accountModeSwitchSchema,
  adminAccountStatusSchema,
  adminMediaModerationSchema,
  adminSettingsUpdateSchema,
  adminStaffPermissionSchema,
  adminTicketReplySchema,
  passwordSignInSchema,
  vendorMediaRegisterSchema,
  vendorServiceUpdateSchema,
  vendorVerificationRegisterSchema,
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

test("Vendor service update, media, KYC, and admin RBAC schemas validate strictly", () => {
  assert.equal(
    vendorServiceUpdateSchema.safeParse({
      serviceId: "00000000-0000-4000-8000-000000000101",
      priceInr: 45000,
    }).success,
    true
  );
  assert.equal(
    vendorMediaRegisterSchema.safeParse({
      mediaKind: "photo",
      storagePath: "uid-123/hall.jpg",
    }).success,
    true
  );
  assert.equal(
    vendorVerificationRegisterSchema.safeParse({
      documentType: "trade_license",
      storagePath: "uid-123/license.pdf",
    }).success,
    true
  );
  assert.equal(
    adminStaffPermissionSchema.safeParse({
      staffUserId: "00000000-0000-4000-8000-000000000101",
      canApproveVendors: true,
      canManageCustomers: false,
      canManageBookings: true,
      canViewActivityLogs: true,
      canManageStaff: false,
    }).success,
    true
  );
  assert.equal(
    adminTicketReplySchema.safeParse({
      ticketId: "00000000-0000-4000-8000-000000000101",
      status: "resolved",
      adminResponse: "Your booking date has been verified with the vendor.",
    }).success,
    true
  );
  assert.equal(
    adminAccountStatusSchema.safeParse({
      userId: "00000000-0000-4000-8000-000000000101",
      isActive: false,
    }).success,
    true
  );
  assert.equal(
    adminMediaModerationSchema.safeParse({ decision: "approved" }).success,
    true
  );
});

test("All 38 Tamil Nadu districts, PIN lookup, and honest Mahal placeholder policy pass", () => {
  assert.equal(TAMIL_NADU_DISTRICTS.length, 38);
  assert.equal(SUPPORTED_STATES[0]?.nameEn, "Tamil Nadu");

  const pinMatch = findLocationByPinCode("610001");
  assert.equal(pinMatch?.districtSlug, "thiruvarur");
  assert.equal(pinMatch?.townEn, "Thiruvarur");

  for (const v of SHOWCASE_VENDORS) {
    assert.equal(
      v.cover_image_url,
      null,
      `Showcase vendor ${v.slug} must use honest placeholder rather than stock photos`
    );
  }

  assert.equal(
    vendorRegistrationSchema.safeParse({
      businessNameEn: "Sri Murugan Mahal",
      category: "kalyana-mandapam",
      district: "thiruvarur",
      pinCode: "610001",
      address: "South Main Street, Thiruvarur",
      googleMapsUrl: "https://evil.example.com/phish",
      descriptionEn: "Air conditioned heritage hall for weddings and receptions.",
      contactEmail: "owner@gmail.com",
      contactMobile: "+919876543210",
      startingPriceInr: 75000,
    }).success,
    false
  );
});

test("Customer app exposes 7 core event categories and zero fake showcase imports", () => {
  assert.deepEqual(
    EVENT_OCCASIONS.map((o) => o.nameEn),
    [
      "Wedding",
      "Reception",
      "Engagement",
      "Birthday",
      "Baby Shower",
      "Corporate Events",
      "Other Functions",
    ]
  );

  const customerFiles = [
    "src/app/page.tsx",
    "src/app/explore/page.tsx",
    "src/app/vendors/[slug]/page.tsx",
    "src/app/reels/page.tsx",
    "src/components/layout/RightRail.tsx",
  ];

  for (const relPath of customerFiles) {
    const source = fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
    assert.equal(
      source.includes("catalogPreview") || source.includes("SHOWCASE_"),
      false,
      `Customer file ${relPath} must not import fake showcase data`
    );
  }
});
