/**
 * Supabase Database Schema Definitions
 * 
 * This file specifies the relational database schema corresponding to PostgreSQL
 * tables in Supabase for when real backend integration is configured.
 */

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          phone: string | null;
          role: 'customer' | 'vendor' | 'admin';
          location: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          full_name: string;
          phone?: string | null;
          role?: 'customer' | 'vendor' | 'admin';
          location?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['users']['Insert']>;
      };
      categories: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          icon: string | null;
          is_active: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          description?: string | null;
          icon?: string | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['categories']['Insert']>;
      };
      locations: {
        Row: {
          id: string;
          name: string;
          district: string;
          state: string;
          is_active: boolean;
        };
        Insert: {
          id?: string;
          name: string;
          district: string;
          state?: string;
          is_active?: boolean;
        };
        Update: Partial<Database['public']['Tables']['locations']['Insert']>;
      };
      vendors: {
        Row: {
          id: string;
          user_id: string | null;
          name: string;
          category_id: string;
          category_slug: string;
          tagline: string | null;
          description: string;
          location_id: string | null;
          location_name: string;
          address: string;
          starting_price: number;
          price_unit: string;
          price_tier: 'budget' | 'standard' | 'premium' | 'luxury';
          capacity: number | null;
          dining_capacity: number | null;
          hall_type: 'indoor' | 'outdoor' | 'both' | null;
          is_ac: boolean;
          has_parking: boolean;
          parking_capacity: number | null;
          rooms_available: number | null;
          facilities: string[];
          images: string[];
          primary_image: string;
          contact_person: string;
          contact_phone: string;
          contact_email: string;
          is_verified: boolean;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['vendors']['Row']> & {
          name: string;
          category_slug: string;
          location_name: string;
          starting_price: number;
        };
        Update: Partial<Database['public']['Tables']['vendors']['Insert']>;
      };
      vendor_availability: {
        Row: {
          id: string;
          vendor_id: string;
          date: string; // YYYY-MM-DD
          status: 'available' | 'booked' | 'blocked';
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          vendor_id: string;
          date: string;
          status: 'available' | 'booked' | 'blocked';
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['vendor_availability']['Insert']>;
      };
      bookings: {
        Row: {
          id: string;
          reference_number: string;
          vendor_id: string;
          customer_id: string;
          event_date: string;
          event_type: string;
          guest_count: number;
          status: 'pending' | 'confirmed' | 'declined' | 'completed';
          total_price: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          reference_number: string;
          vendor_id: string;
          customer_id: string;
          event_date: string;
          event_type: string;
          guest_count: number;
          status?: 'pending' | 'confirmed' | 'declined' | 'completed';
          total_price?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['bookings']['Insert']>;
      };
      enquiries: {
        Row: {
          id: string;
          reference_number: string;
          vendor_id: string;
          customer_id: string | null;
          customer_name: string;
          customer_email: string;
          customer_phone: string;
          event_date: string;
          event_type: string;
          guest_count: number;
          message: string;
          status: 'pending' | 'responded' | 'closed';
          created_at: string;
        };
        Insert: {
          id?: string;
          reference_number: string;
          vendor_id: string;
          customer_id?: string | null;
          customer_name: string;
          customer_email: string;
          customer_phone: string;
          event_date: string;
          event_type: string;
          guest_count: number;
          message: string;
          status?: 'pending' | 'responded' | 'closed';
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['enquiries']['Insert']>;
      };
      reviews: {
        Row: {
          id: string;
          vendor_id: string;
          customer_id: string;
          rating: number; // 1-5
          review_text: string;
          is_verified_booking: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          vendor_id: string;
          customer_id: string;
          rating: number;
          review_text: string;
          is_verified_booking?: boolean;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['reviews']['Insert']>;
      };
    };
  };
}
