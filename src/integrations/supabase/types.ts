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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      catches: {
        Row: {
          created_at: string
          display_name: string
          fish_name: string
          id: string
          kg: number
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          fish_name: string
          id?: string
          kg: number
          user_id: string
          value: number
        }
        Update: {
          created_at?: string
          display_name?: string
          fish_name?: string
          id?: string
          kg?: number
          user_id?: string
          value?: number
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          body: string
          created_at: string
          display_name: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          display_name: string
          id?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          display_name?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      fish_species: {
        Row: {
          chance: number
          enabled: boolean
          id: string
          max_kg: number
          min_kg: number
          name: string
          points: number
          power: number
          price: number
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          chance?: number
          enabled?: boolean
          id?: string
          max_kg?: number
          min_kg?: number
          name: string
          points?: number
          power?: number
          price?: number
          sort_order?: number
        }
        Update: {
          chance?: number
          enabled?: boolean
          id?: string
          max_kg?: number
          min_kg?: number
          name?: string
          points?: number
          power?: number
          price?: number
          sort_order?: number
        }
        Relationships: []
      }
      lake_stock: {
        Row: {
          lake_id: string
          quantity: number
          species_id: string
        }
        ComputedFields: never
        Insert: {
          lake_id: string
          quantity?: number
          species_id: string
        }
        Update: {
          lake_id?: string
          quantity?: number
          species_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lake_stock_lake_id_fkey"
            columns: ["lake_id"]
            isOneToOne: false
            referencedRelation: "lakes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lake_stock_species_id_fkey"
            columns: ["species_id"]
            isOneToOne: false
            referencedRelation: "fish_species"
            referencedColumns: ["id"]
          },
        ]
      }
      lakes: {
        Row: {
          capacity: number
          enabled: boolean
          id: string
          name: string
          sort_order: number
          stocked: number
        }
        ComputedFields: never
        Insert: {
          capacity?: number
          enabled?: boolean
          id?: string
          name: string
          sort_order?: number
          stocked?: number
        }
        Update: {
          capacity?: number
          enabled?: boolean
          id?: string
          name?: string
          sort_order?: number
          stocked?: number
        }
        Relationships: []
      }
      player_state: {
        Row: {
          equipped: NonNullable<Json>
          equipped_bait: string
          equipped_float: string
          equipped_line: string
          equipped_rod: string
          money: number
          owned_gear: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          equipped?: NonNullable<Json>
          equipped_bait?: string
          equipped_float?: string
          equipped_line?: string
          equipped_rod?: string
          money?: number
          owned_gear?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          equipped?: NonNullable<Json>
          equipped_bait?: string
          equipped_float?: string
          equipped_line?: string
          equipped_rod?: string
          money?: number
          owned_gear?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tackle_items: {
        Row: {
          bite_window: number
          blurb: string
          enabled: boolean
          id: string
          name: string
          price: number
          progress_rate: number
          rare_boost: number
          slot: string
          sort_order: number
          tension_rate: number
        }
        ComputedFields: never
        Insert: {
          bite_window?: number
          blurb?: string
          enabled?: boolean
          id?: string
          name: string
          price?: number
          progress_rate?: number
          rare_boost?: number
          slot: string
          sort_order?: number
          tension_rate?: number
        }
        Update: {
          bite_window?: number
          blurb?: string
          enabled?: boolean
          id?: string
          name?: string
          price?: number
          progress_rate?: number
          rare_boost?: number
          slot?: string
          sort_order?: number
          tension_rate?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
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
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
