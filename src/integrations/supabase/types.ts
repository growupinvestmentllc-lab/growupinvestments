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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      capital_contributions: {
        Row: {
          capital: number
          created_at: string
          deposits: NonNullable<Json>
          documents: NonNullable<Json>
          id: string
          investor_id: string
          ownership_pct: number | null
          profit: number
          project_id: string | null
          project_profit: number | null
          project_roi: number | null
          project_status: string
          property_address: string
          rate_pct: number
          sale_price: number | null
          title: string
          total_cost: number | null
          total_to_collect: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          capital: number
          created_at?: string
          deposits?: NonNullable<Json>
          documents?: NonNullable<Json>
          id?: string
          investor_id: string
          ownership_pct?: number | null
          profit: number
          project_id?: string | null
          project_profit?: number | null
          project_roi?: number | null
          project_status?: string
          property_address: string
          rate_pct: number
          sale_price?: number | null
          title: string
          total_cost?: number | null
          total_to_collect: number
          updated_at?: string
        }
        Update: {
          capital?: number
          created_at?: string
          deposits?: NonNullable<Json>
          documents?: NonNullable<Json>
          id?: string
          investor_id?: string
          ownership_pct?: number | null
          profit?: number
          project_id?: string | null
          project_profit?: number | null
          project_roi?: number | null
          project_status?: string
          property_address?: string
          rate_pct?: number
          sale_price?: number | null
          title?: string
          total_cost?: number | null
          total_to_collect?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "capital_contributions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      comparables: {
        Row: {
          address: string
          created_at: string
          days_on_market: number | null
          id: string
          project_id: string
          sale_date: string | null
          sale_price: number
          sqft_living: number | null
          sqft_total: number | null
        }
        ComputedFields: never
        Insert: {
          address: string
          created_at?: string
          days_on_market?: number | null
          id?: string
          project_id: string
          sale_date?: string | null
          sale_price?: number
          sqft_living?: number | null
          sqft_total?: number | null
        }
        Update: {
          address?: string
          created_at?: string
          days_on_market?: number | null
          id?: string
          project_id?: string
          sale_date?: string | null
          sale_price?: number
          sqft_living?: number | null
          sqft_total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "comparables_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_requests: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string | null
          name: string
          opportunity_id: string | null
          opportunity_name: string | null
          phone: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message?: string | null
          name: string
          opportunity_id?: string | null
          opportunity_name?: string | null
          phone?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string | null
          name?: string
          opportunity_id?: string | null
          opportunity_name?: string | null
          phone?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contact_requests_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      hunter_offerings: {
        Row: {
          active: boolean
          bathrooms: number | null
          bedrooms: number | null
          commission_pct: number | null
          construction_cost: number | null
          created_at: string
          deposit_required: number | null
          expected_roi: number | null
          expected_sale_price: number | null
          gallery: string[]
          id: string
          image_url: string | null
          kind: string
          location: string | null
          lot_cost: number | null
          model: string | null
          notes: string | null
          price: number | null
          proforma_url: string | null
          progress_pct: number | null
          rent_gross: number | null
          rent_net: number | null
          sort_order: number
          sqft_living: number | null
          sqft_total: number | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          bathrooms?: number | null
          bedrooms?: number | null
          commission_pct?: number | null
          construction_cost?: number | null
          created_at?: string
          deposit_required?: number | null
          expected_roi?: number | null
          expected_sale_price?: number | null
          gallery?: string[]
          id?: string
          image_url?: string | null
          kind: string
          location?: string | null
          lot_cost?: number | null
          model?: string | null
          notes?: string | null
          price?: number | null
          proforma_url?: string | null
          progress_pct?: number | null
          rent_gross?: number | null
          rent_net?: number | null
          sort_order?: number
          sqft_living?: number | null
          sqft_total?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          bathrooms?: number | null
          bedrooms?: number | null
          commission_pct?: number | null
          construction_cost?: number | null
          created_at?: string
          deposit_required?: number | null
          expected_roi?: number | null
          expected_sale_price?: number | null
          gallery?: string[]
          id?: string
          image_url?: string | null
          kind?: string
          location?: string | null
          lot_cost?: number | null
          model?: string | null
          notes?: string | null
          price?: number | null
          proforma_url?: string | null
          progress_pct?: number | null
          rent_gross?: number | null
          rent_net?: number | null
          sort_order?: number
          sqft_living?: number | null
          sqft_total?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      hunter_sales: {
        Row: {
          address: string
          buyer_name: string | null
          commission_amount: number | null
          commission_pct: number | null
          created_at: string
          hunter_id: string
          id: string
          kind: string
          notes: string | null
          sale_date: string | null
          sale_price: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address: string
          buyer_name?: string | null
          commission_amount?: number | null
          commission_pct?: number | null
          created_at?: string
          hunter_id: string
          id?: string
          kind: string
          notes?: string | null
          sale_date?: string | null
          sale_price?: number | null
          updated_at?: string
        }
        Update: {
          address?: string
          buyer_name?: string | null
          commission_amount?: number | null
          commission_pct?: number | null
          created_at?: string
          hunter_id?: string
          id?: string
          kind?: string
          notes?: string | null
          sale_date?: string | null
          sale_price?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      investment_payments: {
        Row: {
          amount: number
          created_at: string
          description: string | null
          id: string
          investment_id: string
          paid_on: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          description?: string | null
          id?: string
          investment_id: string
          paid_on?: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string | null
          id?: string
          investment_id?: string
          paid_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "investment_payments_investment_id_fkey"
            columns: ["investment_id"]
            isOneToOne: false
            referencedRelation: "investments"
            referencedColumns: ["id"]
          },
        ]
      }
      investments: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          owner_llc: string
          percentage: number
          project_id: string
          total_deposited: number
          total_pending: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          owner_llc: string
          percentage?: number
          project_id: string
          total_deposited?: number
          total_pending?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          owner_llc?: string
          percentage?: number
          project_id?: string
          total_deposited?: number
          total_pending?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "investments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      loans: {
        Row: {
          borrower: string
          borrower_signer: string | null
          collateral_address: string | null
          collateral_description: string | null
          collateral_project_id: string | null
          created_at: string
          document_name: string | null
          document_path: string | null
          docusign_envelope_id: string | null
          id: string
          interest_at_maturity: number
          investor_id: string
          issue_date: string
          lender: string
          lender_signed_date: string | null
          maturity_date: string
          principal: number
          rate_pct: number
          status: string
          total_at_maturity: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          borrower: string
          borrower_signer?: string | null
          collateral_address?: string | null
          collateral_description?: string | null
          collateral_project_id?: string | null
          created_at?: string
          document_name?: string | null
          document_path?: string | null
          docusign_envelope_id?: string | null
          id?: string
          interest_at_maturity: number
          investor_id: string
          issue_date: string
          lender: string
          lender_signed_date?: string | null
          maturity_date: string
          principal: number
          rate_pct: number
          status?: string
          total_at_maturity: number
          updated_at?: string
        }
        Update: {
          borrower?: string
          borrower_signer?: string | null
          collateral_address?: string | null
          collateral_description?: string | null
          collateral_project_id?: string | null
          created_at?: string
          document_name?: string | null
          document_path?: string | null
          docusign_envelope_id?: string | null
          id?: string
          interest_at_maturity?: number
          investor_id?: string
          issue_date?: string
          lender?: string
          lender_signed_date?: string | null
          maturity_date?: string
          principal?: number
          rate_pct?: number
          status?: string
          total_at_maturity?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "loans_collateral_project_id_fkey"
            columns: ["collateral_project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunities: {
        Row: {
          architect: string | null
          bathrooms: number | null
          bedrooms: number | null
          builder: string | null
          contact_url: string | null
          created_at: string
          expected_roi: number
          garage: string | null
          id: string
          image_url: string | null
          investor_id: string | null
          location: string
          model: string | null
          name: string
          sqft_living: number | null
          sqft_total: number | null
          status: string
          study: number | null
          total_investment: number
        }
        ComputedFields: never
        Insert: {
          architect?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          builder?: string | null
          contact_url?: string | null
          created_at?: string
          expected_roi?: number
          garage?: string | null
          id?: string
          image_url?: string | null
          investor_id?: string | null
          location: string
          model?: string | null
          name: string
          sqft_living?: number | null
          sqft_total?: number | null
          status?: string
          study?: number | null
          total_investment?: number
        }
        Update: {
          architect?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          builder?: string | null
          contact_url?: string | null
          created_at?: string
          expected_roi?: number
          garage?: string | null
          id?: string
          image_url?: string | null
          investor_id?: string | null
          location?: string
          model?: string | null
          name?: string
          sqft_living?: number | null
          sqft_total?: number | null
          status?: string
          study?: number | null
          total_investment?: number
        }
        Relationships: [
          {
            foreignKeyName: "opportunities_investor_id_fkey"
            columns: ["investor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_for_sale: {
        Row: {
          address: string
          cost_base: number
          created_at: string
          id: string
          investor_id: string | null
          listing_price: number
          notes: string | null
          project_id: string | null
        }
        ComputedFields: never
        Insert: {
          address: string
          cost_base?: number
          created_at?: string
          id?: string
          investor_id?: string | null
          listing_price?: number
          notes?: string | null
          project_id?: string | null
        }
        Update: {
          address?: string
          cost_base?: number
          created_at?: string
          id?: string
          investor_id?: string | null
          listing_price?: number
          notes?: string | null
          project_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_for_sale_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_images: {
        Row: {
          caption: string | null
          created_at: string
          id: string
          image_url: string
          project_id: string
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          id?: string
          image_url: string
          project_id: string
          sort_order?: number | null
        }
        Update: {
          caption?: string | null
          created_at?: string
          id?: string
          image_url?: string
          project_id?: string
          sort_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_images_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_sold: {
        Row: {
          address: string
          cost_base: number | null
          created_at: string
          id: string
          investor_id: string | null
          project_id: string | null
          sale_date: string | null
          sale_price: number
        }
        ComputedFields: never
        Insert: {
          address: string
          cost_base?: number | null
          created_at?: string
          id?: string
          investor_id?: string | null
          project_id?: string | null
          sale_date?: string | null
          sale_price?: number
        }
        Update: {
          address?: string
          cost_base?: number | null
          created_at?: string
          id?: string
          investor_id?: string | null
          project_id?: string | null
          sale_date?: string | null
          sale_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_sold_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          llc_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          llc_name?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          llc_name?: string | null
        }
        Relationships: []
      }
      project_documents: {
        Row: {
          category: string
          created_at: string
          doc_type: string
          file_name: string | null
          file_path: string | null
          id: string
          llc_name: string | null
          project_id: string
          uploaded_at: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          doc_type: string
          file_name?: string | null
          file_path?: string | null
          id?: string
          llc_name?: string | null
          project_id: string
          uploaded_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          doc_type?: string
          file_name?: string | null
          file_path?: string | null
          id?: string
          llc_name?: string | null
          project_id?: string
          uploaded_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_draws: {
        Row: {
          amount: number
          created_at: string
          draw_number: number
          id: string
          label: string | null
          paid: boolean
          paid_date: string | null
          project_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          draw_number: number
          id?: string
          label?: string | null
          paid?: boolean
          paid_date?: string | null
          project_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          draw_number?: number
          id?: string
          label?: string | null
          paid?: boolean
          paid_date?: string | null
          project_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_draws_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_stages: {
        Row: {
          active: boolean
          completed: boolean
          created_at: string
          draw_amount: number | null
          draw_number: number | null
          estimated_date: string | null
          estimated_end_date: string | null
          estimated_start_date: string | null
          id: string
          lot_clearing_completed: boolean
          project_id: string
          stage_group: string | null
          stage_name: string
          stage_order: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          completed?: boolean
          created_at?: string
          draw_amount?: number | null
          draw_number?: number | null
          estimated_date?: string | null
          estimated_end_date?: string | null
          estimated_start_date?: string | null
          id?: string
          lot_clearing_completed?: boolean
          project_id: string
          stage_group?: string | null
          stage_name: string
          stage_order: number
        }
        Update: {
          active?: boolean
          completed?: boolean
          created_at?: string
          draw_amount?: number | null
          draw_number?: number | null
          estimated_date?: string | null
          estimated_end_date?: string | null
          estimated_start_date?: string | null
          id?: string
          lot_clearing_completed?: boolean
          project_id?: string
          stage_group?: string | null
          stage_name?: string
          stage_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_stages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          address: string
          amount_deposited: number
          bathrooms: number | null
          bedrooms: number | null
          construction_cost: number | null
          created_at: string
          estimated_sale_price: number | null
          expected_rent_price: number | null
          expected_sale_price: number | null
          features: string | null
          garage: boolean | null
          hero_image_url: string | null
          id: string
          investor_id: string
          lot_cost: number | null
          model_name: string | null
          notes: string | null
          owner_llc: string | null
          owner_llc_2: string | null
          owner_pct_1: number | null
          owner_pct_2: number | null
          sqft_living: number | null
          sqft_total: number | null
          status: string
          total_contract_value: number | null
          total_cost: number | null
          total_value: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address: string
          amount_deposited?: number
          bathrooms?: number | null
          bedrooms?: number | null
          construction_cost?: number | null
          created_at?: string
          estimated_sale_price?: number | null
          expected_rent_price?: number | null
          expected_sale_price?: number | null
          features?: string | null
          garage?: boolean | null
          hero_image_url?: string | null
          id?: string
          investor_id: string
          lot_cost?: number | null
          model_name?: string | null
          notes?: string | null
          owner_llc?: string | null
          owner_llc_2?: string | null
          owner_pct_1?: number | null
          owner_pct_2?: number | null
          sqft_living?: number | null
          sqft_total?: number | null
          status?: string
          total_contract_value?: number | null
          total_cost?: number | null
          total_value?: number
          updated_at?: string
        }
        Update: {
          address?: string
          amount_deposited?: number
          bathrooms?: number | null
          bedrooms?: number | null
          construction_cost?: number | null
          created_at?: string
          estimated_sale_price?: number | null
          expected_rent_price?: number | null
          expected_sale_price?: number | null
          features?: string | null
          garage?: boolean | null
          hero_image_url?: string | null
          id?: string
          investor_id?: string
          lot_cost?: number | null
          model_name?: string | null
          notes?: string | null
          owner_llc?: string | null
          owner_llc_2?: string | null
          owner_pct_1?: number | null
          owner_pct_2?: number | null
          sqft_living?: number | null
          sqft_total?: number | null
          status?: string
          total_contract_value?: number | null
          total_cost?: number | null
          total_value?: number
          updated_at?: string
        }
        Relationships: []
      }
      property_ownerships: {
        Row: {
          created_at: string
          exit_cost_base: number | null
          exit_date: string | null
          exit_price: number | null
          from_date: string | null
          id: string
          llc_name: string
          notes: string | null
          percentage: number
          project_id: string
          stage: string
          to_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exit_cost_base?: number | null
          exit_date?: string | null
          exit_price?: number | null
          from_date?: string | null
          id?: string
          llc_name: string
          notes?: string | null
          percentage?: number
          project_id: string
          stage?: string
          to_date?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          exit_cost_base?: number | null
          exit_date?: string | null
          exit_price?: number | null
          from_date?: string | null
          id?: string
          llc_name?: string
          notes?: string | null
          percentage?: number
          project_id?: string
          stage?: string
          to_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_ownerships_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      rental_monthly_entries: {
        Row: {
          created_at: string
          expense_admin: number
          expense_insurance: number
          expense_other: number
          expense_repairs: number
          expense_taxes: number
          id: string
          income_other: number
          income_rent: number
          month: number
          paid_on: string | null
          payment_status: string
          property_id: string
          receipt_name: string | null
          receipt_path: string | null
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expense_admin?: number
          expense_insurance?: number
          expense_other?: number
          expense_repairs?: number
          expense_taxes?: number
          id?: string
          income_other?: number
          income_rent?: number
          month: number
          paid_on?: string | null
          payment_status?: string
          property_id: string
          receipt_name?: string | null
          receipt_path?: string | null
          year: number
        }
        Update: {
          created_at?: string
          expense_admin?: number
          expense_insurance?: number
          expense_other?: number
          expense_repairs?: number
          expense_taxes?: number
          id?: string
          income_other?: number
          income_rent?: number
          month?: number
          paid_on?: string | null
          payment_status?: string
          property_id?: string
          receipt_name?: string | null
          receipt_path?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "rental_monthly_entries_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "rental_properties"
            referencedColumns: ["id"]
          },
        ]
      }
      rental_owner_payments: {
        Row: {
          amount: number | null
          created_at: string
          entry_id: string
          id: string
          llc_name: string
          paid_on: string | null
          receipt_name: string | null
          receipt_path: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          entry_id: string
          id?: string
          llc_name: string
          paid_on?: string | null
          receipt_name?: string | null
          receipt_path?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          entry_id?: string
          id?: string
          llc_name?: string
          paid_on?: string | null
          receipt_name?: string | null
          receipt_path?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rental_owner_payments_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "rental_monthly_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      rental_properties: {
        Row: {
          address: string
          annual_rent: number | null
          cap_rate: number | null
          created_at: string
          estimated_sale_price: number | null
          id: string
          insurance_annual: number | null
          investor_id: string | null
          lease_end: string | null
          lease_start: string | null
          management_annual: number | null
          monthly_expenses: number
          monthly_rent: number
          notes: string | null
          other_monthly_expenses: number
          owner_name: string | null
          ownership_pct: number
          project_id: string | null
          property_tax_annual: number | null
          purchase_price: number | null
          sort_order: number
          status: string
          tenant_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address: string
          annual_rent?: number | null
          cap_rate?: number | null
          created_at?: string
          estimated_sale_price?: number | null
          id?: string
          insurance_annual?: number | null
          investor_id?: string | null
          lease_end?: string | null
          lease_start?: string | null
          management_annual?: number | null
          monthly_expenses?: number
          monthly_rent?: number
          notes?: string | null
          other_monthly_expenses?: number
          owner_name?: string | null
          ownership_pct?: number
          project_id?: string | null
          property_tax_annual?: number | null
          purchase_price?: number | null
          sort_order?: number
          status?: string
          tenant_name?: string | null
          updated_at?: string
        }
        Update: {
          address?: string
          annual_rent?: number | null
          cap_rate?: number | null
          created_at?: string
          estimated_sale_price?: number | null
          id?: string
          insurance_annual?: number | null
          investor_id?: string | null
          lease_end?: string | null
          lease_start?: string | null
          management_annual?: number | null
          monthly_expenses?: number
          monthly_rent?: number
          notes?: string | null
          other_monthly_expenses?: number
          owner_name?: string | null
          ownership_pct?: number
          project_id?: string | null
          property_tax_annual?: number | null
          purchase_price?: number | null
          sort_order?: number
          status?: string
          tenant_name?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rental_properties_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_user_llc: { Args: Record<PropertyKey, never>; Returns: string }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      ensure_project_documents: {
        Args: { _project_id: string }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "investor" | "hunter"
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
      app_role: ["admin", "investor", "hunter"],
    },
  },
} as const
