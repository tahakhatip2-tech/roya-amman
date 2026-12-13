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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      assigned_routes: {
        Row: {
          coordinates: Json
          created_at: string
          id: string
          name: string
          status: string
          workspace_id: string
          zone_id: string | null
        }
        Insert: {
          coordinates?: Json
          created_at?: string
          id?: string
          name: string
          status?: string
          workspace_id: string
          zone_id?: string | null
        }
        Update: {
          coordinates?: Json
          created_at?: string
          id?: string
          name?: string
          status?: string
          workspace_id?: string
          zone_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assigned_routes_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assigned_routes_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "cleaning_zones"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_records: {
        Row: {
          accuracy_m: number
          attendance_type: string
          created_at: string
          employee_id: string
          id: string
          latitude: number
          longitude: number
          photo_path: string
          user_id: string
          work_date: string
          workspace_id: string
        }
        Insert: {
          accuracy_m: number
          attendance_type: string
          created_at?: string
          employee_id: string
          id?: string
          latitude: number
          longitude: number
          photo_path: string
          user_id: string
          work_date?: string
          workspace_id: string
        }
        Update: {
          accuracy_m?: number
          attendance_type?: string
          created_at?: string
          employee_id?: string
          id?: string
          latitude?: number
          longitude?: number
          photo_path?: string
          user_id?: string
          work_date?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_records_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_records_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          entity: string
          id: string
          new_value: Json | null
          previous_value: Json | null
          record_id: string | null
          user_id: string | null
          workspace_id: string
        }
        Insert: {
          action: string
          created_at?: string
          entity: string
          id?: string
          new_value?: Json | null
          previous_value?: Json | null
          record_id?: string | null
          user_id?: string | null
          workspace_id: string
        }
        Update: {
          action?: string
          created_at?: string
          entity?: string
          id?: string
          new_value?: Json | null
          previous_value?: Json | null
          record_id?: string | null
          user_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      cities: {
        Row: {
          country: string
          created_at: string
          id: string
          latitude: number
          longitude: number
          name: string
          name_en: string
          workspace_id: string
        }
        Insert: {
          country?: string
          created_at?: string
          id?: string
          latitude?: number
          longitude?: number
          name: string
          name_en?: string
          workspace_id: string
        }
        Update: {
          country?: string
          created_at?: string
          id?: string
          latitude?: number
          longitude?: number
          name?: string
          name_en?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cities_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      cleaning_zones: {
        Row: {
          city_id: string | null
          code: string
          created_at: string
          id: string
          latitude: number
          longitude: number
          name: string
          radius_m: number
          status: string
          workspace_id: string
        }
        Insert: {
          city_id?: string | null
          code: string
          created_at?: string
          id?: string
          latitude?: number
          longitude?: number
          name: string
          radius_m?: number
          status?: string
          workspace_id: string
        }
        Update: {
          city_id?: string | null
          code?: string
          created_at?: string
          id?: string
          latitude?: number
          longitude?: number
          name?: string
          radius_m?: number
          status?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cleaning_zones_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cleaning_zones_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      districts: {
        Row: {
          city_id: string
          created_at: string
          id: string
          name: string
          workspace_id: string
        }
        Insert: {
          city_id: string
          created_at?: string
          id?: string
          name: string
          workspace_id: string
        }
        Update: {
          city_id?: string
          created_at?: string
          id?: string
          name?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "districts_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "districts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_locations: {
        Row: {
          accuracy_m: number
          employee_id: string
          inside_zone: boolean
          latitude: number
          longitude: number
          received_at: string
          tracking_active: boolean
          user_id: string
          workspace_id: string
        }
        Insert: {
          accuracy_m: number
          employee_id: string
          inside_zone: boolean
          latitude: number
          longitude: number
          received_at?: string
          tracking_active?: boolean
          user_id: string
          workspace_id: string
        }
        Update: {
          accuracy_m?: number
          employee_id?: string
          inside_zone?: boolean
          latitude?: number
          longitude?: number
          received_at?: string
          tracking_active?: boolean
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_locations_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: true
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_locations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          city_id: string | null
          created_at: string
          employee_code: string
          employment_date: string
          full_name: string
          id: string
          job_title: string
          shift_name: string
          status: string
          user_id: string | null
          workspace_id: string
          zone_id: string | null
        }
        Insert: {
          city_id?: string | null
          created_at?: string
          employee_code: string
          employment_date?: string
          full_name: string
          id?: string
          job_title?: string
          shift_name?: string
          status?: string
          user_id?: string | null
          workspace_id: string
          zone_id?: string | null
        }
        Update: {
          city_id?: string | null
          created_at?: string
          employee_code?: string
          employment_date?: string
          full_name?: string
          id?: string
          job_title?: string
          shift_name?: string
          status?: string
          user_id?: string | null
          workspace_id?: string
          zone_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employees_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employees_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employees_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "cleaning_zones"
            referencedColumns: ["id"]
          },
        ]
      }
      geofence_events: {
        Row: {
          employee_id: string
          event_type: string
          id: string
          latitude: number
          longitude: number
          received_at: string
          user_id: string
          workspace_id: string
          zone_id: string
        }
        Insert: {
          employee_id: string
          event_type: string
          id?: string
          latitude: number
          longitude: number
          received_at?: string
          user_id: string
          workspace_id: string
          zone_id: string
        }
        Update: {
          employee_id?: string
          event_type?: string
          id?: string
          latitude?: number
          longitude?: number
          received_at?: string
          user_id?: string
          workspace_id?: string
          zone_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "geofence_events_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "geofence_events_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "geofence_events_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "cleaning_zones"
            referencedColumns: ["id"]
          },
        ]
      }
      gps_location_history: {
        Row: {
          accuracy_m: number
          employee_id: string
          id: string
          inside_zone: boolean
          latitude: number
          longitude: number
          received_at: string
          user_id: string
          workspace_id: string
        }
        Insert: {
          accuracy_m: number
          employee_id: string
          id?: string
          inside_zone: boolean
          latitude: number
          longitude: number
          received_at?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          accuracy_m?: number
          employee_id?: string
          id?: string
          inside_zone?: boolean
          latitude?: number
          longitude?: number
          received_at?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gps_location_history_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gps_location_history_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      landfill_facilities: {
        Row: {
          capacity_tonnes: number
          created_at: string
          facility_type: string
          id: string
          latitude: number
          longitude: number
          name: string
          workspace_id: string
        }
        Insert: {
          capacity_tonnes?: number
          created_at?: string
          facility_type?: string
          id?: string
          latitude?: number
          longitude?: number
          name: string
          workspace_id: string
        }
        Update: {
          capacity_tonnes?: number
          created_at?: string
          facility_type?: string
          id?: string
          latitude?: number
          longitude?: number
          name?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "landfill_facilities_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          description: string
          id: string
          priority: string
          resolved: boolean
          title: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          description?: string
          id?: string
          priority?: string
          resolved?: boolean
          title: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          priority?: string
          resolved?: boolean
          title?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string
          id: string
          language: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id: string
          language?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id?: string
          language?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: string
          user_id: string
          workspace_id: string
        }
        Insert: {
          id?: string
          role: string
          user_id: string
          workspace_id: string
        }
        Update: {
          id?: string
          role?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          category: string
          city_id: string | null
          created_at: string
          driver_id: string | null
          id: string
          latitude: number | null
          longitude: number | null
          plate_number: string
          status: string
          workspace_id: string
        }
        Insert: {
          category?: string
          city_id?: string | null
          created_at?: string
          driver_id?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          plate_number: string
          status?: string
          workspace_id: string
        }
        Update: {
          category?: string
          city_id?: string | null
          created_at?: string
          driver_id?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          plate_number?: string
          status?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      waste_collection_operations: {
        Row: {
          city_id: string | null
          collected_at: string
          created_at: string
          facility_id: string | null
          id: string
          quantity_tonnes: number
          status: string
          vehicle_id: string | null
          workspace_id: string
        }
        Insert: {
          city_id?: string | null
          collected_at?: string
          created_at?: string
          facility_id?: string | null
          id?: string
          quantity_tonnes?: number
          status?: string
          vehicle_id?: string | null
          workspace_id: string
        }
        Update: {
          city_id?: string | null
          collected_at?: string
          created_at?: string
          facility_id?: string | null
          id?: string
          quantity_tonnes?: number
          status?: string
          vehicle_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waste_collection_operations_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waste_collection_operations_facility_id_fkey"
            columns: ["facility_id"]
            isOneToOne: false
            referencedRelation: "landfill_facilities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waste_collection_operations_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waste_collection_operations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          created_at: string
          id: string
          is_demo: boolean
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_demo?: boolean
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          is_demo?: boolean
          name?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_manage: { Args: { w: string }; Returns: boolean }
      create_workspace: { Args: { company_name: string }; Returns: string }
      operational_summary: { Args: { w: string }; Returns: Json }
      record_employee_location: {
        Args: { accuracy: number; lat: number; lng: number }
        Returns: {
          accuracy_m: number
          employee_id: string
          inside_zone: boolean
          latitude: number
          longitude: number
          received_at: string
          tracking_active: boolean
          user_id: string
          workspace_id: string
        }
        SetofOptions: {
          from: "*"
          to: "employee_locations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      stop_employee_tracking: { Args: never; Returns: undefined }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
