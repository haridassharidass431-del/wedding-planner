import type {
  AccountMode,
  AvailabilityStatus,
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
        };
        Insert: {
          id: string;
          role?: UserRole;
          active_mode?: AccountMode;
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
          active_mode?: AccountMode;
          full_name?: string | null;
          mobile_number?: string | null;
          preferred_language?: Locale;
          district?: string | null;
          avatar_url?: string | null;
          is_active?: boolean;
        };
        Relationships: [];
      };
      customer_profiles: {
        Row: {
          user_id: string;
          preferred_district: string | null;
          preferred_event_type: string | null;
          city: string | null;
          saved_budget_inr: number | null;
          notification_email: boolean;
          notification_sms: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          preferred_district?: string | null;
          preferred_event_type?: string | null;
          city?: string | null;
          saved_budget_inr?: number | null;
          notification_email?: boolean;
          notification_sms?: boolean;
        };
        Update: {
          preferred_district?: string | null;
          preferred_event_type?: string | null;
          city?: string | null;
          saved_budget_inr?: number | null;
          notification_email?: boolean;
          notification_sms?: boolean;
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
          state: string;
          district: string;
          town_city: string | null;
          locality: string | null;
          pin_code: string | null;
          city_area: string | null;
          address: string | null;
          google_maps_url: string | null;
          latitude: number | null;
          longitude: number | null;
          capacity_seating: number | null;
          capacity_dining: number | null;
          facilities: unknown;
          service_districts: string[];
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
          state?: string;
          district: string;
          town_city?: string | null;
          locality?: string | null;
          pin_code?: string | null;
          city_area?: string | null;
          address?: string | null;
          google_maps_url?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          capacity_seating?: number | null;
          capacity_dining?: number | null;
          facilities?: unknown;
          service_districts?: string[];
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
          state?: string;
          district?: string;
          town_city?: string | null;
          locality?: string | null;
          pin_code?: string | null;
          city_area?: string | null;
          address?: string | null;
          google_maps_url?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          capacity_seating?: number | null;
          capacity_dining?: number | null;
          facilities?: unknown;
          service_districts?: string[];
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
      vendor_verifications: {
        Row: {
          id: string;
          vendor_id: string;
          document_type: string;
          storage_path: string;
          document_number_masked: string | null;
          verification_status: "pending" | "verified" | "rejected";
          reviewed_by: string | null;
          reviewer_notes: string | null;
          reviewed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          vendor_id: string;
          document_type: string;
          storage_path: string;
          document_number_masked?: string | null;
        };
        Update: {
          verification_status?: "pending" | "verified" | "rejected";
          reviewed_by?: string | null;
          reviewer_notes?: string | null;
          reviewed_at?: string | null;
        };
        Relationships: [];
      };
      event_categories: {
        Row: {
          id: string;
          slug: string;
          name_en: string;
          name_ta: string;
          description_en: string | null;
          description_ta: string | null;
          display_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          slug: string;
          name_en: string;
          name_ta: string;
          description_en?: string | null;
          description_ta?: string | null;
          display_order?: number;
          is_active?: boolean;
        };
        Update: {
          name_en?: string;
          name_ta?: string;
          description_en?: string | null;
          description_ta?: string | null;
          display_order?: number;
          is_active?: boolean;
        };
        Relationships: [];
      };
      service_categories: {
        Row: {
          id: string;
          slug: string;
          name_en: string;
          name_ta: string;
          summary_en: string | null;
          summary_ta: string | null;
          icon_key: string;
          display_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          slug: string;
          name_en: string;
          name_ta: string;
          summary_en?: string | null;
          summary_ta?: string | null;
          icon_key?: string;
          display_order?: number;
          is_active?: boolean;
        };
        Update: {
          name_en?: string;
          name_ta?: string;
          summary_en?: string | null;
          summary_ta?: string | null;
          icon_key?: string;
          display_order?: number;
          is_active?: boolean;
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
      service_packages: {
        Row: {
          id: string;
          vendor_id: string;
          service_id: string | null;
          package_name_en: string;
          package_name_ta: string | null;
          price_inr: number;
          inclusions: string[];
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          vendor_id: string;
          service_id?: string | null;
          package_name_en: string;
          package_name_ta?: string | null;
          price_inr: number;
          inclusions?: string[];
          is_active?: boolean;
        };
        Update: {
          package_name_en?: string;
          package_name_ta?: string | null;
          price_inr?: number;
          inclusions?: string[];
          is_active?: boolean;
        };
        Relationships: [];
      };
      vendor_media: {
        Row: {
          id: string;
          vendor_id: string;
          media_kind: "photo" | "reel";
          storage_path: string;
          public_url: string | null;
          caption_en: string | null;
          caption_ta: string | null;
          duration_seconds: number | null;
          is_cover: boolean;
          display_order: number;
          moderation_status: "pending" | "approved" | "rejected";
          reviewed_by: string | null;
          reviewed_at: string | null;
          rejection_reason: string | null;
          created_at: string;
        };
        Insert: {
          vendor_id: string;
          media_kind: "photo" | "reel";
          storage_path: string;
          public_url?: string | null;
          caption_en?: string | null;
          caption_ta?: string | null;
          duration_seconds?: number | null;
          is_cover?: boolean;
          display_order?: number;
          moderation_status?: "pending" | "approved" | "rejected";
        };
        Update: {
          caption_en?: string | null;
          caption_ta?: string | null;
          is_cover?: boolean;
          display_order?: number;
          moderation_status?: "pending" | "approved" | "rejected";
          reviewed_by?: string | null;
          reviewed_at?: string | null;
          rejection_reason?: string | null;
        };
        Relationships: [];
      };
      reels: {
        Row: {
          id: string;
          vendor_id: string;
          title_en: string;
          title_ta: string | null;
          video_storage_path: string;
          thumbnail_url: string | null;
          district: string;
          category: string;
          views_count: number;
          likes_count: number;
          is_published: boolean;
          created_at: string;
        };
        Insert: {
          vendor_id: string;
          title_en: string;
          title_ta?: string | null;
          video_storage_path: string;
          thumbnail_url?: string | null;
          district: string;
          category: string;
          is_published?: boolean;
        };
        Update: {
          title_en?: string;
          title_ta?: string | null;
          is_published?: boolean;
        };
        Relationships: [];
      };
      vendor_availability: {
        Row: {
          id: string;
          vendor_id: string;
          available_date: string;
          status: AvailabilityStatus;
          note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          vendor_id: string;
          available_date: string;
          status?: AvailabilityStatus;
          note?: string | null;
        };
        Update: {
          status?: AvailabilityStatus;
          note?: string | null;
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
      booking_items: {
        Row: {
          id: string;
          booking_id: string;
          service_id: string | null;
          package_id: string | null;
          item_title: string;
          quantity: number;
          unit_price_inr: number;
          subtotal_inr: number;
          created_at: string;
        };
        Insert: {
          booking_id: string;
          service_id?: string | null;
          package_id?: string | null;
          item_title: string;
          quantity?: number;
          unit_price_inr: number;
          subtotal_inr: number;
        };
        Update: never;
        Relationships: [];
      };
      booking_status_history: {
        Row: {
          id: string;
          booking_id: string;
          previous_status: BookingStatus | null;
          new_status: BookingStatus;
          changed_by: string | null;
          note: string | null;
          created_at: string;
        };
        Insert: {
          booking_id: string;
          previous_status?: BookingStatus | null;
          new_status: BookingStatus;
          changed_by?: string | null;
          note?: string | null;
        };
        Update: never;
        Relationships: [];
      };
      payments: {
        Row: {
          id: string;
          booking_id: string;
          customer_id: string;
          vendor_id: string;
          amount_inr: number;
          currency: string;
          gateway: string;
          gateway_order_id: string | null;
          gateway_payment_id: string | null;
          status: "pending" | "authorized" | "captured" | "failed" | "refunded";
          verified_via_webhook: boolean;
          paid_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          booking_id: string;
          customer_id: string;
          vendor_id: string;
          amount_inr: number;
          currency?: string;
          gateway?: string;
          gateway_order_id?: string | null;
          gateway_payment_id?: string | null;
          status?: "pending" | "authorized" | "captured" | "failed" | "refunded";
          verified_via_webhook?: boolean;
          paid_at?: string | null;
        };
        Update: {
          gateway_payment_id?: string | null;
          status?: "pending" | "authorized" | "captured" | "failed" | "refunded";
          verified_via_webhook?: boolean;
          paid_at?: string | null;
        };
        Relationships: [];
      };
      transactions: {
        Row: {
          id: string;
          payment_id: string | null;
          booking_id: string | null;
          actor_id: string | null;
          tx_type: "charge" | "payout" | "refund" | "subscription" | "commission";
          amount_inr: number;
          status: "pending" | "settled" | "failed" | "reversed";
          external_ref: string | null;
          metadata: Record<string, unknown>;
          created_at: string;
        };
        Insert: {
          payment_id?: string | null;
          booking_id?: string | null;
          actor_id?: string | null;
          tx_type: "charge" | "payout" | "refund" | "subscription" | "commission";
          amount_inr: number;
          status?: "pending" | "settled" | "failed" | "reversed";
          external_ref?: string | null;
          metadata?: Record<string, unknown>;
        };
        Update: never;
        Relationships: [];
      };
      refunds: {
        Row: {
          id: string;
          payment_id: string;
          booking_id: string;
          amount_inr: number;
          reason: string;
          status: "requested" | "approved" | "processed" | "rejected";
          processed_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          payment_id: string;
          booking_id: string;
          amount_inr: number;
          reason: string;
        };
        Update: {
          status?: "requested" | "approved" | "processed" | "rejected";
          processed_by?: string | null;
        };
        Relationships: [];
      };
      commissions: {
        Row: {
          id: string;
          booking_id: string;
          vendor_id: string;
          gross_amount_inr: number;
          commission_rate_pct: number;
          commission_amount_inr: number;
          vendor_net_inr: number;
          settlement_status: "pending" | "settled" | "waived";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          booking_id: string;
          vendor_id: string;
          gross_amount_inr: number;
          commission_rate_pct?: number;
          commission_amount_inr: number;
          vendor_net_inr: number;
        };
        Update: {
          settlement_status?: "pending" | "settled" | "waived";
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
      favorites: {
        Row: {
          id: string;
          customer_id: string;
          vendor_id: string;
          created_at: string;
        };
        Insert: {
          customer_id: string;
          vendor_id: string;
        };
        Update: never;
        Relationships: [];
      };
      notifications: {
        Row: {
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
        };
        Insert: {
          user_id: string;
          title_en: string;
          title_ta?: string | null;
          body_en: string;
          body_ta?: string | null;
          category?: "booking" | "approval" | "payment" | "review" | "support" | "system";
          link_url?: string | null;
        };
        Update: {
          is_read?: boolean;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          vendor_id: string;
          plan_code: "free_starter" | "growth_pro" | "featured_elite";
          price_inr: number;
          status: "active" | "past_due" | "cancelled" | "expired";
          starts_at: string;
          ends_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          vendor_id: string;
          plan_code?: "free_starter" | "growth_pro" | "featured_elite";
          price_inr?: number;
          status?: "active" | "past_due" | "cancelled" | "expired";
        };
        Update: {
          plan_code?: "free_starter" | "growth_pro" | "featured_elite";
          price_inr?: number;
          status?: "active" | "past_due" | "cancelled" | "expired";
          ends_at?: string | null;
        };
        Relationships: [];
      };
      support_tickets: {
        Row: {
          id: string;
          user_id: string;
          role_context: "customer" | "vendor";
          subject: string;
          message: string;
          status: "open" | "in_progress" | "resolved" | "closed";
          admin_response: string | null;
          resolved_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          role_context?: "customer" | "vendor";
          subject: string;
          message: string;
        };
        Update: {
          status?: "open" | "in_progress" | "resolved" | "closed";
          admin_response?: string | null;
          resolved_by?: string | null;
        };
        Relationships: [];
      };
      platform_settings: {
        Row: {
          key: string;
          value: unknown;
          updated_by: string | null;
          updated_at: string;
        };
        Insert: {
          key: string;
          value: unknown;
          updated_by?: string | null;
        };
        Update: {
          value?: unknown;
          updated_by?: string | null;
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
      locations: {
        Row: {
          id: string;
          country: string;
          state: string;
          district_slug: string;
          district_en: string;
          district_ta: string;
          town_en: string;
          town_ta: string;
          locality_en: string | null;
          locality_ta: string | null;
          pin_code: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          country?: string;
          state?: string;
          district_slug: string;
          district_en: string;
          district_ta: string;
          town_en: string;
          town_ta: string;
          locality_en?: string | null;
          locality_ta?: string | null;
          pin_code?: string | null;
          is_active?: boolean;
        };
        Update: {
          district_en?: string;
          district_ta?: string;
          town_en?: string;
          town_ta?: string;
          locality_en?: string | null;
          locality_ta?: string | null;
          pin_code?: string | null;
          is_active?: boolean;
        };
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
    Functions: {
      create_verified_booking: {
        Args: {
          p_vendor_id: string;
          p_service_id: string | null;
          p_package_id: string | null;
          p_event_date: string;
          p_event_time_slot: string | null;
          p_event_type: string;
          p_district: string;
          p_venue_address: string | null;
          p_guest_count: number | null;
          p_customer_notes: string | null;
        };
        Returns: Database["public"]["Tables"]["bookings"]["Row"];
      };
    };
    Enums: {
      user_role: UserRole;
      vendor_approval_status: VendorApprovalStatus;
      booking_status: BookingStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
