export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      analytics_events: {
        Row: {
          created_at: string
          event_data: Json | null
          event_type: string
          id: string
          page_url: string | null
          referrer: string | null
          session_id: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          event_data?: Json | null
          event_type: string
          id?: string
          page_url?: string | null
          referrer?: string | null
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_data?: Json | null
          event_type?: string
          id?: string
          page_url?: string | null
          referrer?: string | null
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author_id: string
          content: string
          cover_image_url: string | null
          created_at: string
          excerpt: string | null
          id: string
          is_published: boolean | null
          published_at: string | null
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          author_id: string
          content: string
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          is_published?: boolean | null
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          content?: string
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          is_published?: boolean | null
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      case_analyses: {
        Row: {
          case_description: string
          case_type: string
          created_at: string
          full_result: Json | null
          id: string
          is_paid: boolean | null
          jurisdiction: string
          preview_result: Json | null
          user_id: string | null
        }
        Insert: {
          case_description: string
          case_type: string
          created_at?: string
          full_result?: Json | null
          id?: string
          is_paid?: boolean | null
          jurisdiction: string
          preview_result?: Json | null
          user_id?: string | null
        }
        Update: {
          case_description?: string
          case_type?: string
          created_at?: string
          full_result?: Json | null
          id?: string
          is_paid?: boolean | null
          jurisdiction?: string
          preview_result?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          created_at: string
          id: string
          is_from_user: boolean | null
          message: string
          session_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_from_user?: boolean | null
          message: string
          session_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_from_user?: boolean | null
          message?: string
          session_id?: string
          user_id?: string
        }
        Relationships: []
      }
      client_intakes: {
        Row: {
          client_message: string
          created_at: string
          details: Json
          id: string
          identity: Json | null
          status: string
          updated_at: string
          user_id: string
          version: string
        }
        Insert: {
          client_message?: string
          created_at?: string
          details: Json
          id?: string
          identity?: Json | null
          status?: string
          updated_at?: string
          user_id: string
          version?: string
        }
        Update: {
          client_message?: string
          created_at?: string
          details?: Json
          id?: string
          identity?: Json | null
          status?: string
          updated_at?: string
          user_id?: string
          version?: string
        }
        Relationships: []
      }
      community_referrals: {
        Row: {
          case_type: string
          created_at: string
          draw_month: string | null
          draw_status: string
          id: string
          is_successful: boolean | null
          is_winner: boolean | null
          notes: string | null
          referred_email: string
          referred_name: string
          referred_phone: string | null
          referrer_email: string
          referrer_name: string
          referrer_phone: string | null
          status: string
          updated_at: string
        }
        Insert: {
          case_type: string
          created_at?: string
          draw_month?: string | null
          draw_status?: string
          id?: string
          is_successful?: boolean | null
          is_winner?: boolean | null
          notes?: string | null
          referred_email: string
          referred_name: string
          referred_phone?: string | null
          referrer_email: string
          referrer_name: string
          referrer_phone?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          case_type?: string
          created_at?: string
          draw_month?: string | null
          draw_status?: string
          id?: string
          is_successful?: boolean | null
          is_winner?: boolean | null
          notes?: string | null
          referred_email?: string
          referred_name?: string
          referred_phone?: string | null
          referrer_email?: string
          referrer_name?: string
          referrer_phone?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      consultations: {
        Row: {
          case_details: string | null
          created_at: string
          duration_minutes: number | null
          google_calendar_event_id: string | null
          google_meet_link: string | null
          id: string
          is_free_consultation: boolean | null
          lawyer_id: string | null
          scheduled_at: string
          service_type: string
          status: Database["public"]["Enums"]["consultation_status"] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          case_details?: string | null
          created_at?: string
          duration_minutes?: number | null
          google_calendar_event_id?: string | null
          google_meet_link?: string | null
          id?: string
          is_free_consultation?: boolean | null
          lawyer_id?: string | null
          scheduled_at: string
          service_type: string
          status?: Database["public"]["Enums"]["consultation_status"] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          case_details?: string | null
          created_at?: string
          duration_minutes?: number | null
          google_calendar_event_id?: string | null
          google_meet_link?: string | null
          id?: string
          is_free_consultation?: boolean | null
          lawyer_id?: string | null
          scheduled_at?: string
          service_type?: string
          status?: Database["public"]["Enums"]["consultation_status"] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultations_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "current_lawyer_active"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultations_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultations_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers_public"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_subscriptions: {
        Row: {
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          id: string
          is_active: boolean | null
          stripe_subscription_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          is_active?: boolean | null
          stripe_subscription_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          is_active?: boolean | null
          stripe_subscription_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      contract_templates: {
        Row: {
          category: string
          created_at: string
          description: string | null
          download_count: number | null
          file_url: string
          id: string
          is_active: boolean | null
          jurisdiction: string
          name: string
          preview_url: string | null
        }
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          download_count?: number | null
          file_url: string
          id?: string
          is_active?: boolean | null
          jurisdiction: string
          name: string
          preview_url?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          download_count?: number | null
          file_url?: string
          id?: string
          is_active?: boolean | null
          jurisdiction?: string
          name?: string
          preview_url?: string | null
        }
        Relationships: []
      }
      faqs: {
        Row: {
          answer: string
          category: string | null
          created_at: string
          display_order: number | null
          id: string
          is_active: boolean | null
          question: string
        }
        Insert: {
          answer: string
          category?: string | null
          created_at?: string
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          question: string
        }
        Update: {
          answer?: string
          category?: string | null
          created_at?: string
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          question?: string
        }
        Relationships: []
      }
      intake_events: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          id: string
          intake_id: string
        }
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          id?: string
          intake_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          id?: string
          intake_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "intake_events_intake_id_fkey"
            columns: ["intake_id"]
            isOneToOne: false
            referencedRelation: "client_intakes"
            referencedColumns: ["id"]
          },
        ]
      }
      intake_reviews: {
        Row: {
          conflict_checked: boolean
          funds_checked: boolean
          identification_checked: boolean
          intake_id: string
          monitoring_record: string
          notes: string
          organization_checked: boolean
          reviewed_at: string | null
          reviewed_by: string | null
          third_party_checked: boolean
          verification: string
          verification_record: string
        }
        Insert: {
          conflict_checked?: boolean
          funds_checked?: boolean
          identification_checked?: boolean
          intake_id: string
          monitoring_record?: string
          notes?: string
          organization_checked?: boolean
          reviewed_at?: string | null
          reviewed_by?: string | null
          third_party_checked?: boolean
          verification?: string
          verification_record?: string
        }
        Update: {
          conflict_checked?: boolean
          funds_checked?: boolean
          identification_checked?: boolean
          intake_id?: string
          monitoring_record?: string
          notes?: string
          organization_checked?: boolean
          reviewed_at?: string | null
          reviewed_by?: string | null
          third_party_checked?: boolean
          verification?: string
          verification_record?: string
        }
        Relationships: [
          {
            foreignKeyName: "intake_reviews_intake_id_fkey"
            columns: ["intake_id"]
            isOneToOne: true
            referencedRelation: "client_intakes"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_case_assignments: {
        Row: {
          case_analysis_id: string | null
          consultation_id: string | null
          created_at: string
          email_sent_at: string | null
          id: string
          lawyer_id: string
          notes: string | null
          referral_id: string | null
          status: string
          updated_at: string
        }
        Insert: {
          case_analysis_id?: string | null
          consultation_id?: string | null
          created_at?: string
          email_sent_at?: string | null
          id?: string
          lawyer_id: string
          notes?: string | null
          referral_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          case_analysis_id?: string | null
          consultation_id?: string | null
          created_at?: string
          email_sent_at?: string | null
          id?: string
          lawyer_id?: string
          notes?: string | null
          referral_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_case_assignments_case_analysis_id_fkey"
            columns: ["case_analysis_id"]
            isOneToOne: false
            referencedRelation: "case_analyses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_case_assignments_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: false
            referencedRelation: "consultations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_case_assignments_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "current_lawyer_active"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_case_assignments_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_case_assignments_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_case_assignments_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "community_referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_presence: {
        Row: {
          channels: string[]
          display_name: string
          is_affiliate: boolean
          is_available: boolean
          last_seen: string
          lawyer_id: string
          practice_areas: string[]
        }
        Insert: {
          channels?: string[]
          display_name?: string
          is_affiliate?: boolean
          is_available?: boolean
          last_seen?: string
          lawyer_id: string
          practice_areas?: string[]
        }
        Update: {
          channels?: string[]
          display_name?: string
          is_affiliate?: boolean
          is_available?: boolean
          last_seen?: string
          lawyer_id?: string
          practice_areas?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_presence_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: true
            referencedRelation: "current_lawyer_active"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_presence_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: true
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lawyer_presence_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: true
            referencedRelation: "lawyers_public"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_referral_requests: {
        Row: {
          ai_recommendations: Json | null
          case_description: string
          created_at: string
          email: string
          full_name: string
          id: string
          location: string
          matched_lawyer_id: string | null
          phone: string | null
          practice_area: string
          preferred_contact: string | null
          status: string | null
          updated_at: string
          urgency: string | null
        }
        Insert: {
          ai_recommendations?: Json | null
          case_description: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          location: string
          matched_lawyer_id?: string | null
          phone?: string | null
          practice_area: string
          preferred_contact?: string | null
          status?: string | null
          updated_at?: string
          urgency?: string | null
        }
        Update: {
          ai_recommendations?: Json | null
          case_description?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          location?: string
          matched_lawyer_id?: string | null
          phone?: string | null
          practice_area?: string
          preferred_contact?: string | null
          status?: string | null
          updated_at?: string
          urgency?: string | null
        }
        Relationships: []
      }
      lawyers: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          email: string | null
          full_name: string
          google_calendar_id: string | null
          id: string
          is_active: boolean
          is_affiliate: boolean
          lso_number: string
          phone: string | null
          practice_areas: string[]
          updated_at: string
          user_id: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          google_calendar_id?: string | null
          id?: string
          is_active?: boolean
          is_affiliate?: boolean
          lso_number: string
          phone?: string | null
          practice_areas?: string[]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          google_calendar_id?: string | null
          id?: string
          is_active?: boolean
          is_affiliate?: boolean
          lso_number?: string
          phone?: string | null
          practice_areas?: string[]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      live_consult_messages: {
        Row: {
          body: string
          consult_id: string
          created_at: string
          id: string
          sender_id: string | null
          sender_role: string
        }
        Insert: {
          body: string
          consult_id: string
          created_at?: string
          id?: string
          sender_id?: string | null
          sender_role: string
        }
        Update: {
          body?: string
          consult_id?: string
          created_at?: string
          id?: string
          sender_id?: string | null
          sender_role?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_consult_messages_consult_id_fkey"
            columns: ["consult_id"]
            isOneToOne: false
            referencedRelation: "live_consults"
            referencedColumns: ["id"]
          },
        ]
      }
      live_consults: {
        Row: {
          billable_minutes: number
          billing_status: string
          channel: string
          client_id: string | null
          client_name: string
          client_phone: string
          created_at: string
          deposit_session_id: string | null
          ended_at: string | null
          guest_token: string | null
          id: string
          is_emergency: boolean
          lawyer_id: string | null
          meeting_link: string
          other_parties: string
          question: string
          requested_lawyer_id: string | null
          started_at: string | null
          status: string
        }
        Insert: {
          billable_minutes?: number
          billing_status?: string
          channel: string
          client_id?: string | null
          client_name: string
          client_phone?: string
          created_at?: string
          deposit_session_id?: string | null
          ended_at?: string | null
          guest_token?: string | null
          id?: string
          is_emergency?: boolean
          lawyer_id?: string | null
          meeting_link?: string
          other_parties?: string
          question: string
          requested_lawyer_id?: string | null
          started_at?: string | null
          status?: string
        }
        Update: {
          billable_minutes?: number
          billing_status?: string
          channel?: string
          client_id?: string | null
          client_name?: string
          client_phone?: string
          created_at?: string
          deposit_session_id?: string | null
          ended_at?: string | null
          guest_token?: string | null
          id?: string
          is_emergency?: boolean
          lawyer_id?: string | null
          meeting_link?: string
          other_parties?: string
          question?: string
          requested_lawyer_id?: string | null
          started_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_consults_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "current_lawyer_active"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_consults_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_consults_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_consults_requested_lawyer_id_fkey"
            columns: ["requested_lawyer_id"]
            isOneToOne: false
            referencedRelation: "current_lawyer_active"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_consults_requested_lawyer_id_fkey"
            columns: ["requested_lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_consults_requested_lawyer_id_fkey"
            columns: ["requested_lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyers_public"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          created_at: string
          ends_at: string | null
          id: string
          is_active: boolean
          plan: string
          started_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          ends_at?: string | null
          id?: string
          is_active?: boolean
          plan: string
          started_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          id?: string
          is_active?: boolean
          plan?: string
          started_at?: string
          user_id?: string
        }
        Relationships: []
      }
      monthly_reports: {
        Row: {
          created_at: string
          generated_by: string | null
          id: string
          report_data: Json
          report_month: string
          report_type: string
        }
        Insert: {
          created_at?: string
          generated_by?: string | null
          id?: string
          report_data: Json
          report_month: string
          report_type: string
        }
        Update: {
          created_at?: string
          generated_by?: string | null
          id?: string
          report_data?: Json
          report_month?: string
          report_type?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_cents: number
          consultation_id: string | null
          created_at: string
          currency: string | null
          id: string
          payment_type: string
          status: Database["public"]["Enums"]["payment_status"] | null
          stripe_payment_intent_id: string | null
          user_id: string
        }
        Insert: {
          amount_cents: number
          consultation_id?: string | null
          created_at?: string
          currency?: string | null
          id?: string
          payment_type: string
          status?: Database["public"]["Enums"]["payment_status"] | null
          stripe_payment_intent_id?: string | null
          user_id: string
        }
        Update: {
          amount_cents?: number
          consultation_id?: string | null
          created_at?: string
          currency?: string | null
          id?: string
          payment_type?: string
          status?: Database["public"]["Enums"]["payment_status"] | null
          stripe_payment_intent_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: false
            referencedRelation: "consultations"
            referencedColumns: ["id"]
          },
        ]
      }
      price_match_requests: {
        Row: {
          budget_range: string
          case_description: string
          created_at: string
          email: string
          full_name: string
          id: string
          phone: string | null
          practice_area: string
          quote_reference: string | null
          quoted_amount: string | null
          quoted_law_firm: string | null
          quoted_lawyer_name: string | null
          scope_details: string | null
          status: string
          updated_at: string
        }
        Insert: {
          budget_range: string
          case_description: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          phone?: string | null
          practice_area: string
          quote_reference?: string | null
          quoted_amount?: string | null
          quoted_law_firm?: string | null
          quoted_lawyer_name?: string | null
          scope_details?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          budget_range?: string
          case_description?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          phone?: string | null
          practice_area?: string
          quote_reference?: string | null
          quoted_amount?: string | null
          quoted_law_firm?: string | null
          quoted_lawyer_name?: string | null
          scope_details?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          company: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          company?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          company?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      promo_spots_counter: {
        Row: {
          id: string
          spots_remaining: number
          total_spots: number
          updated_at: string
        }
        Insert: {
          id?: string
          spots_remaining?: number
          total_spots?: number
          updated_at?: string
        }
        Update: {
          id?: string
          spots_remaining?: number
          total_spots?: number
          updated_at?: string
        }
        Relationships: []
      }
      purchases: {
        Row: {
          amount_cents: number | null
          created_at: string | null
          currency: string | null
          decided_at: string | null
          decided_by: string | null
          environment: string
          holiday_promotion: string | null
          id: string
          payment_intent_id: string | null
          price_id: string
          product_name: string | null
          status: string
          stripe_customer_id: string | null
          stripe_session_id: string
          user_id: string | null
        }
        Insert: {
          amount_cents?: number | null
          created_at?: string | null
          currency?: string | null
          decided_at?: string | null
          decided_by?: string | null
          environment?: string
          holiday_promotion?: string | null
          id?: string
          payment_intent_id?: string | null
          price_id: string
          product_name?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_session_id: string
          user_id?: string | null
        }
        Update: {
          amount_cents?: number | null
          created_at?: string | null
          currency?: string | null
          decided_at?: string | null
          decided_by?: string | null
          environment?: string
          holiday_promotion?: string | null
          id?: string
          payment_intent_id?: string | null
          price_id?: string
          product_name?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_session_id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      reviews: {
        Row: {
          client_company: string | null
          client_name: string
          created_at: string
          id: string
          is_approved: boolean | null
          rating: number
          review_text: string
          user_id: string
        }
        Insert: {
          client_company?: string | null
          client_name: string
          created_at?: string
          id?: string
          is_approved?: boolean | null
          rating: number
          review_text: string
          user_id: string
        }
        Update: {
          client_company?: string | null
          client_name?: string
          created_at?: string
          id?: string
          is_approved?: boolean | null
          rating?: number
          review_text?: string
          user_id?: string
        }
        Relationships: []
      }
      subscriber_counter: {
        Row: {
          ai_spots_claimed: number
          id: string
          last_ai_decrement_at: string
          next_ai_decrement_at: string
          real_spots_claimed: number
          spots_remaining: number
          updated_at: string
        }
        Insert: {
          ai_spots_claimed?: number
          id?: string
          last_ai_decrement_at?: string
          next_ai_decrement_at?: string
          real_spots_claimed?: number
          spots_remaining?: number
          updated_at?: string
        }
        Update: {
          ai_spots_claimed?: number
          id?: string
          last_ai_decrement_at?: string
          next_ai_decrement_at?: string
          real_spots_claimed?: number
          spots_remaining?: number
          updated_at?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean | null
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          environment: string
          id: string
          price_id: string
          product_id: string
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          cancel_at_period_end?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id: string
          product_id: string
          status?: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id?: string
          product_id?: string
          status?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      current_lawyer_active: {
        Row: {
          id: string | null
        }
        Insert: {
          id?: string | null
        }
        Update: {
          id?: string | null
        }
        Relationships: []
      }
      current_user_roles: {
        Row: {
          role: Database["public"]["Enums"]["app_role"] | null
        }
        Insert: {
          role?: Database["public"]["Enums"]["app_role"] | null
        }
        Update: {
          role?: Database["public"]["Enums"]["app_role"] | null
        }
        Relationships: []
      }
      lawyers_public: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string | null
          full_name: string | null
          id: string | null
          is_active: boolean | null
          lso_number: string | null
          practice_areas: string[] | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          is_active?: boolean | null
          lso_number?: string | null
          practice_areas?: string[] | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          is_active?: boolean | null
          lso_number?: string | null
          practice_areas?: string[] | null
        }
        Relationships: []
      }
    }
    Functions: {
      request_guest_token: { Args: never; Returns: string }
      tick_ai_subscriber_spot: { Args: never; Returns: undefined }
    }
    Enums: {
      app_role: "admin" | "client" | "lawyer"
      consultation_status: "pending" | "confirmed" | "completed" | "cancelled"
      payment_status: "pending" | "paid" | "failed" | "refunded"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "client", "lawyer"],
      consultation_status: ["pending", "confirmed", "completed", "cancelled"],
      payment_status: ["pending", "paid", "failed", "refunded"],
    },
  },
} as const
