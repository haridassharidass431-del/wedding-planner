import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

import { updateBookingStatusSchema } from "../src/lib/validation/booking.ts";
import {
  vendorAvailabilitySchema,
  vendorMediaRegisterSchema,
  vendorMediaUpdateSchema,
  vendorPackageSchema,
  vendorPackageUpdateSchema,
  vendorServiceSchema,
  vendorServiceUpdateSchema,
  vendorVerificationRegisterSchema,
} from "../src/lib/validation/marketplace.ts";
import {
  vendorProfileUpdateSchema,
  vendorRegistrationSchema,
} from "../src/lib/validation/vendor.ts";

test("Vendor registration validates applicant name, Gmail, mobile, district, and price", () => {
  const valid = vendorRegistrationSchema.safeParse({
    ownerFullName: "Karthikeyan S",
    businessNameEn: "Thiruvarur Heritage Mahal",
    category: "kalyana-mandapam",
    state: "Tamil Nadu",
    district: "thiruvarur",
    townCity: "Thiruvarur",
    pinCode: "610001",
    address: "South Main Street, Thiruvarur",
    googleMapsUrl: "https://www.google.com/maps?q=10.77,79.63",
    descriptionEn:
      "Traditional air-conditioned Kalyana Mandapam with 800 seating and dining.",
    contactEmail: "owner@gmail.com",
    contactMobile: "+919876543210",
    startingPriceInr: 75000,
    serviceDistricts: ["thiruvarur", "nagapattinam"],
  });
  assert.equal(valid.success, true);

  const nonGmail = vendorRegistrationSchema.safeParse({
    ownerFullName: "Karthikeyan S",
    businessNameEn: "Thiruvarur Heritage Mahal",
    category: "kalyana-mandapam",
    district: "thiruvarur",
    address: "South Main Street, Thiruvarur",
    descriptionEn:
      "Traditional air-conditioned Kalyana Mandapam with 800 seating and dining.",
    contactEmail: "owner@yahoo.com",
    contactMobile: "+919876543210",
    startingPriceInr: 75000,
  });
  assert.equal(nonGmail.success, false);
});

test("Vendor profile editing validates full profile and service locations", () => {
  const res = vendorProfileUpdateSchema.safeParse({
    ownerFullName: "Karthikeyan S",
    businessNameEn: "Thiruvarur Heritage Mahal",
    businessNameTa: "திருவாரூர் பாரம்பரிய மஹால்",
    category: "kalyana-mandapam",
    state: "Tamil Nadu",
    district: "thiruvarur",
    townCity: "Thiruvarur",
    locality: "Vijayapuram",
    pinCode: "610001",
    address: "12 South Main Road, Vijayapuram",
    capacitySeating: 800,
    capacityDining: 300,
    facilities: ["ac_hall", "parking", "dining_hall"],
    serviceDistricts: ["thiruvarur", "thanjavur"],
    descriptionEn:
      "Updated description with generator backup, dining hall, and valet parking.",
    contactEmail: "owner@gmail.com",
    contactMobile: "+919876543210",
    startingPriceInr: 85000,
  });
  assert.equal(res.success, true);
});

test("Vendor services, named packages, and activation toggles validate", () => {
  assert.equal(
    vendorServiceSchema.safeParse({
      titleEn: "Full Day AC Mandapam",
      descriptionEn: "Includes hall + generator + cleaning",
      priceInr: 90000,
      priceUnit: "per_day",
    }).success,
    true
  );

  assert.equal(
    vendorServiceUpdateSchema.safeParse({
      serviceId: "00000000-0000-4000-8000-000000000201",
      titleEn: "Full Day AC Mandapam Updated",
      priceInr: 95000,
      isActive: false,
    }).success,
    true
  );

  assert.equal(
    vendorPackageSchema.safeParse({
      packageNameEn: "Muhurtham + Reception Combo",
      priceInr: 145000,
      inclusions: ["AC Hall", "300 Dining", "Stage Lights"],
      isActive: true,
    }).success,
    true
  );

  assert.equal(
    vendorPackageUpdateSchema.safeParse({
      packageId: "00000000-0000-4000-8000-000000000301",
      isActive: false,
    }).success,
    true
  );
});

test("Vendor media and verification upload metadata schemas validate", () => {
  assert.equal(
    vendorMediaRegisterSchema.safeParse({
      mediaKind: "photo",
      storagePath: "00000000-0000-4000-8000-000000000001/1700-hall.jpg",
      publicUrl: "https://example.supabase.co/storage/v1/object/public/vendor-media/hall.jpg",
      captionEn: "Main Wedding Hall",
      isCover: true,
    }).success,
    true
  );

  assert.equal(
    vendorMediaUpdateSchema.safeParse({
      mediaId: "00000000-0000-4000-8000-000000000401",
      isCover: true,
    }).success,
    true
  );

  assert.equal(
    vendorVerificationRegisterSchema.safeParse({
      documentType: "venue_proof",
      storagePath: "00000000-0000-4000-8000-000000000001/1700-deed.pdf",
    }).success,
    true
  );
});

test("Vendor booking status, availability conflict checks, and RLS security guards are enforced", () => {
  assert.equal(
    updateBookingStatusSchema.safeParse({
      status: "accepted",
      vendorNotes: "Muhurtham hall confirmed for 6 AM slot.",
    }).success,
    true
  );

  assert.equal(
    vendorAvailabilitySchema.safeParse({
      availableDate: "2030-06-21",
      status: "blocked",
      note: "Maintenance hold",
    }).success,
    true
  );

  const bookingPatchSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/bookings/[id]/route.ts"),
    "utf8"
  );
  assert.equal(
    bookingPatchSrc.includes("BOOKING_DATE_CONFLICT"),
    true,
    "Booking PATCH route must enforce double-booking date conflict protection"
  );

  const availPostSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/vendor/availability/route.ts"),
    "utf8"
  );
  assert.equal(
    availPostSrc.includes('status", "accepted"') && availPostSrc.includes("409"),
    true,
    "Availability POST route must reject changes on dates with confirmed bookings"
  );

  const vendorRegisterSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/vendors/route.ts"),
    "utf8"
  );
  assert.equal(
    vendorRegisterSrc.includes('approval_status: "pending"'),
    true,
    "New vendor registrations must remain pending Admin approval"
  );

  const vendorDir = path.join(process.cwd(), "src/components/vendor");
  for (const file of fs.readdirSync(vendorDir)) {
    const src = fs.readFileSync(path.join(vendorDir, file), "utf8");
    assert.equal(
      src.includes("SUPABASE_SERVICE_ROLE_KEY") ||
        src.includes("createSupabaseAdminClient"),
      false,
      `Vendor client component ${file} must never reference service role keys or admin client`
    );
  }
});
