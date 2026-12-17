export type Locale = "en" | "ta";

export type UserRole = "customer" | "vendor" | "staff" | "admin";

export type AccountMode = "customer" | "vendor";

export type VendorApprovalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export type MediaModerationStatus = "pending" | "approved" | "rejected";

export type BookingStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled"
  | "completed";

export type AvailabilityStatus = "available" | "booked" | "blocked";

export type SmsProviderKind = "none" | "twilio" | "msg91";

export interface StaffPermissionSet {
  can_approve_vendors: boolean;
  can_manage_customers: boolean;
  can_manage_bookings: boolean;
  can_view_activity_logs: boolean;
  can_manage_staff: boolean;
}

export interface UserProfile {
  id: string;
  role: UserRole;
  active_mode: AccountMode;
  full_name: string | null;
  email: string | null;
  email_verified: boolean;
  mobile_number: string | null;
  mobile_verified: boolean;
  preferred_language: Locale;
  district: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AccountSessionSummary {
  isAuthenticated: boolean;
  userId: string | null;
  fullName: string | null;
  email: string | null;
  role: UserRole | null;
  activeMode: AccountMode;
  emailVerified: boolean;
  mobileVerified: boolean;
  vendorId: string | null;
  vendorStatus: VendorApprovalStatus | "none";
  vendorSlug: string | null;
  vendorName: string | null;
}

export interface VendorSummary {
  id: string;
  slug: string;
  business_name_en: string;
  business_name_ta: string | null;
  category: string;
  state?: string | null;
  district: string;
  town_city?: string | null;
  locality?: string | null;
  pin_code?: string | null;
  city_area: string | null;
  address?: string | null;
  contact_email?: string | null;
  contact_mobile?: string | null;
  google_maps_url?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  capacity_seating?: number | null;
  capacity_dining?: number | null;
  facilities?: string[];
  service_districts?: string[];
  description_en: string | null;
  description_ta: string | null;
  starting_price_inr: number;
  approval_status: VendorApprovalStatus;
  is_featured: boolean;
  cover_image_url: string | null;
  average_rating?: number;
  review_count?: number;
}

export interface VendorMediaItem {
  id: string;
  vendor_id: string;
  media_kind: "photo" | "reel";
  storage_path: string;
  public_url: string | null;
  caption_en: string | null;
  caption_ta: string | null;
  is_cover: boolean;
  moderation_status: MediaModerationStatus;
  rejection_reason?: string | null;
  created_at: string;
}

export interface VendorServiceItem {
  id: string;
  vendor_id: string;
  title_en: string;
  title_ta: string | null;
  description_en: string | null;
  description_ta: string | null;
  price_inr: number;
  price_unit: string;
  capacity_min: number | null;
  capacity_max: number | null;
  is_active: boolean;
}

export interface ServicePackageItem {
  id: string;
  vendor_id: string;
  service_id: string | null;
  package_name_en: string;
  package_name_ta: string | null;
  price_inr: number;
  inclusions: string[];
  is_active: boolean;
}

export interface ReelItem {
  id: string;
  vendor_id: string;
  vendor_name_en: string;
  vendor_name_ta: string;
  vendor_slug: string;
  title_en: string;
  title_ta: string | null;
  thumbnail_url: string | null;
  video_storage_path: string;
  district: string;
  category: string;
  views_count: number;
  likes_count: number;
}

export interface BookingRecord {
  id: string;
  booking_reference: string;
  customer_id: string;
  vendor_id: string;
  service_id: string | null;
  event_date: string;
  event_time_slot: string | null;
  event_type: string;
  district: string;
  venue_address: string | null;
  guest_count: number | null;
  total_amount_inr: number;
  customer_notes: string | null;
  vendor_notes: string | null;
  status: BookingStatus;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title_en: string;
  title_ta: string | null;
  body_en: string;
  body_ta: string | null;
  category: "booking" | "approval" | "payment" | "review" | "support" | "system";
  link_url: string | null;
  is_read: boolean;
  created_at: string;
}

export interface SupportTicketItem {
  id: string;
  user_id: string;
  role_context: "customer" | "vendor";
  subject: string;
  message: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  admin_response: string | null;
  created_at: string;
}

export interface VendorVerificationItem {
  id: string;
  vendor_id: string;
  document_type:
    | "gst_certificate"
    | "pan_card"
    | "aadhaar_masked"
    | "trade_license"
    | "venue_proof";
  storage_path: string;
  document_number_masked: string | null;
  verification_status: "pending" | "verified" | "rejected";
  reviewer_notes: string | null;
  created_at: string;
}
