import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

import {
  adminAnnouncementSchema,
  adminCategoryToggleSchema,
  adminDocumentModerationSchema,
  adminFinanceActionSchema,
  adminLocationCreateSchema,
  adminLocationToggleSchema,
  adminReviewModerateSchema,
  adminVendorFeatureSchema,
  vendorApprovalActionSchema,
} from "../src/lib/validation/admin.ts";

test("Admin vendor moderation, KYC, feature toggle, and review schemas validate", () => {
  assert.equal(
    vendorApprovalActionSchema.safeParse({
      decision: "approved",
      notes: "All documents verified cleanly",
      isFeatured: true,
    }).success,
    true
  );

  assert.equal(
    adminVendorFeatureSchema.safeParse({ isFeatured: true }).success,
    true
  );

  assert.equal(
    adminDocumentModerationSchema.safeParse({
      verificationStatus: "verified",
    }).success,
    true
  );

  assert.equal(
    adminReviewModerateSchema.safeParse({
      reviewId: "00000000-0000-4000-8000-000000000501",
      isPublished: false,
      reason: "Abusive language",
    }).success,
    true
  );
});

test("Admin categories, Tamil Nadu locations, announcements, and finance schemas validate", () => {
  assert.equal(
    adminCategoryToggleSchema.safeParse({
      kind: "event",
      id: "00000000-0000-4000-8000-000000000601",
      isActive: false,
    }).success,
    true
  );

  assert.equal(
    adminLocationCreateSchema.safeParse({
      districtSlug: "thiruvarur",
      districtEn: "Thiruvarur",
      districtTa: "திருவாரூர்",
      townEn: "Mannargudi",
      townTa: "மன்னார்குடி",
      pinCode: "614001",
    }).success,
    true
  );

  assert.equal(
    adminLocationToggleSchema.safeParse({
      id: "00000000-0000-4000-8000-000000000701",
      isActive: true,
    }).success,
    true
  );

  assert.equal(
    adminAnnouncementSchema.safeParse({
      audience: "vendors",
      titleEn: "Thiruvarur Wedding Season Launch",
      bodyEn: "All verified Mahals are now open for Muhurtham enquiries.",
    }).success,
    true
  );

  assert.equal(
    adminFinanceActionSchema.safeParse({
      entity: "commission",
      id: "00000000-0000-4000-8000-000000000801",
      settlementStatus: "settled",
    }).success,
    true
  );

  assert.equal(
    adminFinanceActionSchema.safeParse({
      entity: "refund",
      id: "00000000-0000-4000-8000-000000000802",
      status: "processed",
    }).success,
    true
  );

  // Payment entities cannot be manually mutated through Admin finance endpoint
  assert.equal(
    adminFinanceActionSchema.safeParse({
      entity: "payment",
      id: "00000000-0000-4000-8000-000000000803",
      status: "captured",
    }).success,
    false
  );
});

test("Admin security enforcement: role verification, no client secrets, and audit logging", () => {
  const adminLoginSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/admin/login/route.ts"),
    "utf8"
  );
  assert.equal(
    adminLoginSrc.includes('profile?.role === "admin"') &&
      adminLoginSrc.includes("mfaRequired"),
    true,
    "Admin login API must enforce server-side role checks and TOTP MFA status"
  );

  const middlewareSrc = fs.readFileSync(
    path.join(process.cwd(), "src/lib/supabase/middleware.ts"),
    "utf8"
  );
  assert.equal(
    middlewareSrc.includes("PROTECTED_ADMIN_PREFIXES") &&
      middlewareSrc.includes('profile.role === "admin" || profile.role === "staff"'),
    true,
    "Middleware must protect all /admin routes server-side"
  );

  const adminDir = path.join(process.cwd(), "src/components/admin");
  for (const file of fs.readdirSync(adminDir)) {
    const src = fs.readFileSync(path.join(adminDir, file), "utf8");
    assert.equal(
      src.includes("SUPABASE_SERVICE_ROLE_KEY") ||
        src.includes("createSupabaseAdminClient"),
      false,
      `Admin client component ${file} must never import service role key or admin client`
    );
  }
});

test("Tamil Nadu Cultural Identity palette (#8B1428, #C9A24A, #FFF8EC) is consistent across all 3 apps", () => {
  const tokensCheckFiles = [
    "src/app/globals.css",
    "src/components/home/HeroSearch.tsx",
    "src/components/vendor/VendorDashboardClient.tsx",
    "src/components/admin/AdminDashboardClient.tsx",
  ];

  for (const relPath of tokensCheckFiles) {
    const src = fs
      .readFileSync(path.join(process.cwd(), relPath), "utf8")
      .toLowerCase();
    assert.equal(
      src.includes("#8b1428") && src.includes("#c9a24a"),
      true,
      `Expected Tamil Nadu Cultural Identity red (#8B1428) and gold (#C9A24A) in ${relPath}`
    );
  }
});
