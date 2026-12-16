import type {
  BookingStatus,
  Locale,
  UserRole,
  VendorApprovalStatus,
} from "./domain";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: UserRole;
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
        };
        Insert: {
          id: string;
          role?: UserRole;
          full_name?: string | null;
          email?: string | null;
          email_verified?: boolean;
          mobile_number?: string | null;
          mobile_verified?: boolean;
          preferred_language?: Locale;
          district?: string | null;
          avatar_url?: string | null;
          is_active?: boolean;
        };
        Update: {
          role?: UserRole;
          full_name?: string | null;
          email?: string | null;
          email_verified?: boolean;
          mobile_number?: string | null;
          mobile_verified?: boolean;
          preferred_language?: Locale;
          district?: string | null;
          avatar_url?: string | null;
          is_active?: boolean;
        };
        Relationships: [];
      };
      staff_permissions: {
        Row: {
          id: string;
          staff_user_id: string;
          can_approve_vendors: boolean;
          can_manage_customers: boolean;
          can_manage_bookings: boolean;
          can_view_activity_logs: boolean;
          can_manage_staff: boolean;
          assigned_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          staff_user_id: string;
          can_approve_vendors?: boolean;
          can_manage_customers?: boolean;
          can_manage_bookings?: boolean;
          can_view_activity_logs?: boolean;
          can_manage_staff?: boolean;
          assigned_by?: string | null;
        };
        Update: {
          can_approve_vendors?: boolean;
          can_manage_customers?: boolean;
          can_manage_bookings?: boolean;
          can_view_activity_logs?: boolean;
          can_manage_staff?: boolean;
          assigned_by?: string | null;
        };
        Relationships: [];
      };
      vendors: {
        Row: {
          id: string;
          owner_id: string;
          slug: string;
          business_name_en: string;
          business_name_ta: string | null;
          category: string;
          district: string;
          city_area: string | null;
          address: string | null;
          description_en: string | null;
          description_ta: string | null;
          contact_email: string;
          contact_email_verified: boolean;
          contact_mobile: string;
          contact_mobile_verified: boolean;
          gst_or_reg_number: string | null;
          starting_price_inr: number;
          approval_status: VendorApprovalStatus;
          approval_notes: string | null;
          approved_by: string | null;
          approved_at: string | null;
          is_featured: boolean;
          cover_image_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          slug: string;
          business_name_en: string;
          business_name_ta?: string | null;
          category: string;
          district: string;
          city_area?: string | null;
          address?: string | null;
          description_en?: string | null;
          description_ta?: string | null;
          contact_email: string;
          contact_email_verified?: boolean;
          contact_mobile: string;
          contact_mobile_verified?: boolean;
          gst_or_reg_number?: string | null;
          starting_price_inr?: number;
          approval_status?: VendorApprovalStatus;
          approval_notes?: string | null;
          approved_by?: string | null;
          approved_at?: string | null;
          is_featured?: boolean;
          cover_image_url?: string | null;
        };
        Update: {
          business_name_en?: string;
          business_name_ta?: string | null;
          category?: string;
          district?: string;
          city_area?: string | null;
          address?: string | null;
          description_en?: string | null;
          description_ta?: string | null;
          contact_email?: string;
          contact_email_verified?: boolean;
          contact_mobile?: string;
          contact_mobile_verified?: boolean;
          gst_or_reg_number?: string | null;
          starting_price_inr?: number;
          approval_status?: VendorApprovalStatus;
          approval_notes?: string | null;
          approved_by?: string | null;
          approved_at?: string | null;
          is_featured?: boolean;
          cover_image_url?: string | null;
        };
        Relationships: [];
      };
      services: {
        Row: {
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
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          vendor_id: string;
          title_en: string;
          title_ta?: string | null;
          description_en?: string | null;
          description_ta?: string | null;
          price_inr: number;
          price_unit?: string;
          capacity_min?: number | null;
          capacity_max?: number | null;
          is_active?: boolean;
        };
        Update: {
          title_en?: string;
          title_ta?: string | null;
          description_en?: string | null;
          description_ta?: string | null;
          price_inr?: number;
          price_unit?: string;
          capacity_min?: number | null;
          capacity_max?: number | null;
          is_active?: boolean;
        };
        Relationships: [];
      };
      bookings: {
        Row: {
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
          cancelled_by: string | null;
          cancellation_reason: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          booking_reference: string;
          customer_id: string;
          vendor_id: string;
          service_id?: string | null;
          event_date: string;
          event_time_slot?: string | null;
          event_type: string;
          district: string;
          venue_address?: string | null;
          guest_count?: number | null;
          total_amount_inr: number;
          customer_notes?: string | null;
          vendor_notes?: string | null;
          status?: BookingStatus;
          cancelled_by?: string | null;
          cancellation_reason?: string | null;
        };
        Update: {
          vendor_notes?: string | null;
          status?: BookingStatus;
          cancelled_by?: string | null;
          cancellation_reason?: string | null;
        };
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          booking_id: string;
          customer_id: string;
          vendor_id: string;
          rating: number;
          comment_en: string | null;
          comment_ta: string | null;
          vendor_reply: string | null;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          booking_id: string;
          customer_id: string;
          vendor_id: string;
          rating: number;
          comment_en?: string | null;
          comment_ta?: string | null;
          vendor_reply?: string | null;
          is_published?: boolean;
        };
        Update: {
          rating?: number;
          comment_en?: string | null;
          comment_ta?: string | null;
          vendor_reply?: string | null;
          is_published?: boolean;
        };
        Relationships: [];
      };
      activity_logs: {
        Row: {
          id: number;
          actor_id: string | null;
          actor_role: UserRole | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          metadata: Record<string, unknown>;
          created_at: string;
        };
        Insert: {
          actor_id?: string | null;
          actor_role?: UserRole | null;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          metadata?: Record<string, unknown>;
        };
        Update: never;
        Relationships: [];
      };
    };
    Views: {
      vendor_leaderboard: {
        Row: {
          vendor_id: string;
          slug: string;
          business_name_en: string;
          business_name_ta: string | null;
          category: string;
          district: string;
          approval_status: VendorApprovalStatus;
          total_bookings: number;
          completed_bookings: number;
          active_bookings: number;
          total_gmv_inr: number;
          average_rating: number;
          review_count: number;
        };
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
    Enums: {
      user_role: UserRole;
      vendor_approval_status: VendorApprovalStatus;
      booking_status: BookingStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
