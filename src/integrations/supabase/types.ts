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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      abuse_reports: {
        Row: {
          created_at: string
          description: string
          evidence: Json
          id: string
          incident_type: string
          profile_link: string | null
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          description: string
          evidence?: Json
          id?: string
          incident_type: string
          profile_link?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          evidence?: Json
          id?: string
          incident_type?: string
          profile_link?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      commissioning: {
        Row: {
          commissioning_report: string | null
          created_at: string | null
          customer_id: string
          id: string
          subsidy_received_date: string | null
          updated_at: string | null
        }
        Insert: {
          commissioning_report?: string | null
          created_at?: string | null
          customer_id: string
          id?: string
          subsidy_received_date?: string | null
          updated_at?: string | null
        }
        Update: {
          commissioning_report?: string | null
          created_at?: string | null
          customer_id?: string
          id?: string
          subsidy_received_date?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "commissioning_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      completion_report: {
        Row: {
          completion_date: string | null
          created_at: string | null
          customer_id: string
          document_name: string
          done_by: string | null
          id: string
          remark: string | null
          status: Database["public"]["Enums"]["project_status"] | null
          updated_at: string | null
        }
        Insert: {
          completion_date?: string | null
          created_at?: string | null
          customer_id: string
          document_name: string
          done_by?: string | null
          id?: string
          remark?: string | null
          status?: Database["public"]["Enums"]["project_status"] | null
          updated_at?: string | null
        }
        Update: {
          completion_date?: string | null
          created_at?: string | null
          customer_id?: string
          document_name?: string
          done_by?: string | null
          id?: string
          remark?: string | null
          status?: Database["public"]["Enums"]["project_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "completion_report_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          address: string | null
          consumer_number: string | null
          created_at: string | null
          created_by: string | null
          customer_name: string
          id: string
          mobile_number: string
          order_amount: number | null
          order_date: string | null
          status: Database["public"]["Enums"]["project_status"] | null
          system_capacity: number | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          consumer_number?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_name: string
          id?: string
          mobile_number: string
          order_amount?: number | null
          order_date?: string | null
          status?: Database["public"]["Enums"]["project_status"] | null
          system_capacity?: number | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          consumer_number?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_name?: string
          id?: string
          mobile_number?: string
          order_amount?: number | null
          order_date?: string | null
          status?: Database["public"]["Enums"]["project_status"] | null
          system_capacity?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customers_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          created_at: string | null
          customer_id: string
          document_name: string
          done_by: string | null
          id: string
          notes: string | null
          submitted_to: string | null
          updated_at: string | null
          upload_date: string | null
          upload_status: string | null
        }
        Insert: {
          created_at?: string | null
          customer_id: string
          document_name: string
          done_by?: string | null
          id?: string
          notes?: string | null
          submitted_to?: string | null
          updated_at?: string | null
          upload_date?: string | null
          upload_status?: string | null
        }
        Update: {
          created_at?: string | null
          customer_id?: string
          document_name?: string
          done_by?: string | null
          id?: string
          notes?: string | null
          submitted_to?: string | null
          updated_at?: string | null
          upload_date?: string | null
          upload_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      inspection_qc: {
        Row: {
          created_at: string | null
          customer_id: string
          document_name: string
          id: string
          inspection_approval: boolean | null
          inspection_date: string | null
          inward_no: string | null
          qc_name: string | null
          submission_date: string | null
          submitted: boolean | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          customer_id: string
          document_name: string
          id?: string
          inspection_approval?: boolean | null
          inspection_date?: string | null
          inward_no?: string | null
          qc_name?: string | null
          submission_date?: string | null
          submitted?: boolean | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          customer_id?: string
          document_name?: string
          id?: string
          inspection_approval?: boolean | null
          inspection_date?: string | null
          inward_no?: string | null
          qc_name?: string | null
          submission_date?: string | null
          submitted?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inspection_qc_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      jansamarth_documents: {
        Row: {
          created_at: string | null
          customer_id: string
          document_name: string
          for_submitting_bank: string | null
          handed_to: string | null
          id: string
          in_hand_to_consumer: boolean | null
          submission_date: string | null
          submitted: boolean | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          customer_id: string
          document_name: string
          for_submitting_bank?: string | null
          handed_to?: string | null
          id?: string
          in_hand_to_consumer?: boolean | null
          submission_date?: string | null
          submitted?: boolean | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          customer_id?: string
          document_name?: string
          for_submitting_bank?: string | null
          handed_to?: string | null
          id?: string
          in_hand_to_consumer?: boolean | null
          submission_date?: string | null
          submitted?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "jansamarth_documents_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      meter_fitting: {
        Row: {
          adani_meter_no: string | null
          created_at: string | null
          customer_id: string
          fitting_date: string | null
          generation_meter_no: string | null
          id: string
          system_start_date: string | null
          updated_at: string | null
        }
        Insert: {
          adani_meter_no?: string | null
          created_at?: string | null
          customer_id: string
          fitting_date?: string | null
          generation_meter_no?: string | null
          id?: string
          system_start_date?: string | null
          updated_at?: string | null
        }
        Update: {
          adani_meter_no?: string | null
          created_at?: string | null
          customer_id?: string
          fitting_date?: string | null
          generation_meter_no?: string | null
          id?: string
          system_start_date?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "meter_fitting_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      new_connection: {
        Row: {
          created_at: string | null
          customer_id: string
          date_handed: string | null
          document_name: string
          done_by: string | null
          handed_to: string | null
          id: string
          notes: string | null
          submitted: boolean | null
          updated_at: string | null
          upload_date: string | null
        }
        Insert: {
          created_at?: string | null
          customer_id: string
          date_handed?: string | null
          document_name: string
          done_by?: string | null
          handed_to?: string | null
          id?: string
          notes?: string | null
          submitted?: boolean | null
          updated_at?: string | null
          upload_date?: string | null
        }
        Update: {
          created_at?: string | null
          customer_id?: string
          date_handed?: string | null
          document_name?: string
          done_by?: string | null
          handed_to?: string | null
          id?: string
          notes?: string | null
          submitted?: boolean | null
          updated_at?: string | null
          upload_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "new_connection_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          email: string | null
          full_name: string
          id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          email?: string | null
          full_name: string
          id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          full_name?: string
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      release_order: {
        Row: {
          created_at: string | null
          customer_id: string
          id: string
          release_date: string | null
          release_number: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          customer_id: string
          id?: string
          release_date?: string | null
          release_number?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          customer_id?: string
          id?: string
          release_date?: string | null
          release_number?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "release_order_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      rts_documents: {
        Row: {
          created_at: string | null
          customer_id: string
          document_stage: string
          id: string
          remark: string | null
          updated_at: string | null
          upload_date: string | null
          uploaded: boolean | null
        }
        Insert: {
          created_at?: string | null
          customer_id: string
          document_stage: string
          id?: string
          remark?: string | null
          updated_at?: string | null
          upload_date?: string | null
          uploaded?: boolean | null
        }
        Update: {
          created_at?: string | null
          customer_id?: string
          document_stage?: string
          id?: string
          remark?: string | null
          updated_at?: string | null
          upload_date?: string | null
          uploaded?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "rts_documents_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      sanction: {
        Row: {
          created_at: string | null
          customer_id: string
          id: string
          kw: number | null
          sanction_date: string | null
          sanction_number: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          customer_id: string
          id?: string
          kw?: number | null
          sanction_date?: string | null
          sanction_number?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          customer_id?: string
          id?: string
          kw?: number | null
          sanction_date?: string | null
          sanction_number?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sanction_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      scan_history: {
        Row: {
          created_at: string
          id: string
          input: string
          input_type: string
          level: string
          report: Json
          score: number
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          input: string
          input_type: string
          level?: string
          report: Json
          score?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          input?: string
          input_type?: string
          level?: string
          report?: Json
          score?: number
          user_id?: string
        }
        Relationships: []
      }
      solar_checklist: {
        Row: {
          completion_date: string | null
          created_at: string | null
          customer_id: string
          done_by: string | null
          id: string
          remark: string | null
          status: Database["public"]["Enums"]["project_status"] | null
          task_name: string
          updated_at: string | null
        }
        Insert: {
          completion_date?: string | null
          created_at?: string | null
          customer_id: string
          done_by?: string | null
          id?: string
          remark?: string | null
          status?: Database["public"]["Enums"]["project_status"] | null
          task_name: string
          updated_at?: string | null
        }
        Update: {
          completion_date?: string | null
          created_at?: string | null
          customer_id?: string
          done_by?: string | null
          id?: string
          remark?: string | null
          status?: Database["public"]["Enums"]["project_status"] | null
          task_name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "solar_checklist_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wiring_status: {
        Row: {
          ac_voltage: string | null
          acdb: string | null
          aggregate_capacity: number | null
          cables: string | null
          created_at: string | null
          customer_id: string
          dcdb: string | null
          end_date: string | null
          id: string
          inverter_type: string | null
          mounting_structure: string | null
          pv_module_no: string | null
          start_date: string | null
          technician_name: string | null
          updated_at: string | null
        }
        Insert: {
          ac_voltage?: string | null
          acdb?: string | null
          aggregate_capacity?: number | null
          cables?: string | null
          created_at?: string | null
          customer_id: string
          dcdb?: string | null
          end_date?: string | null
          id?: string
          inverter_type?: string | null
          mounting_structure?: string | null
          pv_module_no?: string | null
          start_date?: string | null
          technician_name?: string | null
          updated_at?: string | null
        }
        Update: {
          ac_voltage?: string | null
          acdb?: string | null
          aggregate_capacity?: number | null
          cables?: string | null
          created_at?: string | null
          customer_id?: string
          dcdb?: string | null
          end_date?: string | null
          id?: string
          inverter_type?: string | null
          mounting_structure?: string | null
          pv_module_no?: string | null
          start_date?: string | null
          technician_name?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wiring_status_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "employee"
      doc_status: "pending" | "submitted" | "approved"
      project_status: "pending" | "in_progress" | "completed"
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
      app_role: ["admin", "employee"],
      doc_status: ["pending", "submitted", "approved"],
      project_status: ["pending", "in_progress", "completed"],
    },
  },
} as const
