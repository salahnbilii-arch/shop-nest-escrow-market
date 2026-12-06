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
      cart_items: {
        Row: {
          listing_id: string
          quantity: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          listing_id: string
          quantity?: number
          user_id: string
        }
        Update: {
          listing_id?: string
          quantity?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          body: string
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      community_reward_entries: {
        Row: {
          created_at: string
          kind: string
          period: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          kind: string
          period: string
          user_id: string
        }
        Update: {
          created_at?: string
          kind?: string
          period?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_reward_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_rewards: {
        Row: {
          amount_cents: number
          created_at: string
          id: string
          kind: string
          period: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          id?: string
          kind: string
          period: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          id?: string
          kind?: string
          period?: string
          user_id?: string
        }
        Relationships: []
      }
      creator_codes: {
        Row: {
          code: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          user_id: string
        }
        Update: {
          code?: string
          user_id?: string
        }
        Relationships: []
      }
      creator_earnings: {
        Row: {
          amount_cents: number
          created_at: string
          id: string
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          id?: string
          source: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          id?: string
          source?: string
          user_id?: string
        }
        Relationships: []
      }
      disputes: {
        Row: {
          buyer_id: string
          created_at: string
          decision: string | null
          evidence: string
          id: string
          order_id: string
          reason: string
          status: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          created_at?: string
          decision?: string | null
          evidence?: string
          id?: string
          order_id: string
          reason: string
          status?: string
        }
        Update: {
          buyer_id?: string
          created_at?: string
          decision?: string | null
          evidence?: string
          id?: string
          order_id?: string
          reason?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "disputes_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      follows: {
        Row: {
          profile_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          profile_id: string
          user_id: string
        }
        Update: {
          profile_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "follows_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      games: {
        Row: {
          art_key: string
          id: string
          name: string
          payout_hold_days: number
          platform: string
          views_count: number
        }
        ComputedFields: never
        Insert: {
          art_key?: string
          id: string
          name: string
          payout_hold_days?: number
          platform: string
          views_count?: number
        }
        Update: {
          art_key?: string
          id?: string
          name?: string
          payout_hold_days?: number
          platform?: string
          views_count?: number
        }
        Relationships: []
      }
      idempotency_keys: {
        Row: {
          created_at: string
          key: string
          result: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          result: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string
          key?: string
          result?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      ledger_accounts: {
        Row: {
          id: string
          kind: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          id: string
          kind: string
          user_id?: string | null
        }
        Update: {
          id?: string
          kind?: string
          user_id?: string | null
        }
        Relationships: []
      }
      ledger_entries: {
        Row: {
          account_id: string
          amount_cents: number
          available_at: string
          created_at: string
          description: string
          id: string
          transaction_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount_cents: number
          available_at?: string
          created_at?: string
          description: string
          id?: string
          transaction_id: string
        }
        Update: {
          account_id?: string
          amount_cents?: number
          available_at?: string
          created_at?: string
          description?: string
          id?: string
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ledger_entries_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "ledger_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      likes: {
        Row: {
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          post_id: string
          user_id: string
        }
        Update: {
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          listing_id: string
          recipient_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          listing_id: string
          recipient_id: string
          sender_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          listing_id?: string
          recipient_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_messages_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_messages_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          accept_offers: boolean
          archived: boolean
          art_key: string
          created_at: string
          description: string
          game_id: string
          id: string
          name: string
          popularity: number
          price_cents: number
          quantity: number
          seller_id: string
        }
        ComputedFields: never
        Insert: {
          accept_offers?: boolean
          archived?: boolean
          art_key?: string
          created_at?: string
          description?: string
          game_id: string
          id?: string
          name: string
          popularity?: number
          price_cents: number
          quantity?: number
          seller_id: string
        }
        Update: {
          accept_offers?: boolean
          archived?: boolean
          art_key?: string
          created_at?: string
          description?: string
          game_id?: string
          id?: string
          name?: string
          popularity?: number
          price_cents?: number
          quantity?: number
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listings_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          attachment_path: string | null
          body: string
          created_at: string
          id: string
          order_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_path?: string | null
          body: string
          created_at?: string
          id?: string
          order_id: string
          sender_id: string
        }
        Update: {
          attachment_path?: string | null
          body?: string
          created_at?: string
          id?: string
          order_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          is_read: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          is_read?: boolean
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_read?: boolean
          user_id?: string
        }
        Relationships: []
      }
      offers: {
        Row: {
          amount_cents: number
          buyer_id: string
          expires_at: string
          id: string
          listing_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          buyer_id: string
          expires_at?: string
          id?: string
          listing_id: string
          status?: string
        }
        Update: {
          amount_cents?: number
          buyer_id?: string
          expires_at?: string
          id?: string
          listing_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "offers_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      order_events: {
        Row: {
          created_at: string
          id: string
          order_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          status: string
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          amount_cents: number
          buyer_id: string
          confirm_deadline: string | null
          confirm_extensions: number
          created_at: string
          id: string
          listing_id: string
          payout_available_at: string | null
          quantity: number
          seller_id: string
          send_deadline: string
          status: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          buyer_id: string
          confirm_deadline?: string | null
          confirm_extensions?: number
          created_at?: string
          id?: string
          listing_id: string
          payout_available_at?: string | null
          quantity?: number
          seller_id: string
          send_deadline?: string
          status?: string
        }
        Update: {
          amount_cents?: number
          buyer_id?: string
          confirm_deadline?: string | null
          confirm_extensions?: number
          created_at?: string
          id?: string
          listing_id?: string
          payout_available_at?: string | null
          quantity?: number
          seller_id?: string
          send_deadline?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          body: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "posts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_key: string
          bio: string
          created_at: string
          display_name: string
          flagged: boolean
          followers_count: number
          following_count: number
          id: string
          is_test: boolean
          rating: number
          referred_by: string | null
          sales_count: number
          social_links: NonNullable<Json>
          username: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          avatar_key?: string
          bio?: string
          created_at?: string
          display_name: string
          flagged?: boolean
          followers_count?: number
          following_count?: number
          id?: string
          is_test?: boolean
          rating?: number
          referred_by?: string | null
          sales_count?: number
          social_links?: NonNullable<Json>
          username: string
          verified?: boolean
        }
        Update: {
          avatar_key?: string
          bio?: string
          created_at?: string
          display_name?: string
          flagged?: boolean
          followers_count?: number
          following_count?: number
          id?: string
          is_test?: boolean
          rating?: number
          referred_by?: string | null
          sales_count?: number
          social_links?: NonNullable<Json>
          username?: string
          verified?: boolean
        }
        Relationships: []
      }
      reviews: {
        Row: {
          body: string
          buyer_id: string
          created_at: string
          id: string
          is_demo: boolean
          listing_id: string | null
          order_id: string | null
          seller_id: string | null
          stars: number
        }
        ComputedFields: never
        Insert: {
          body: string
          buyer_id: string
          created_at?: string
          id?: string
          is_demo?: boolean
          listing_id?: string | null
          order_id?: string | null
          seller_id?: string | null
          stars: number
        }
        Update: {
          body?: string
          buyer_id?: string
          created_at?: string
          id?: string
          is_demo?: boolean
          listing_id?: string | null
          order_id?: string | null
          seller_id?: string | null
          stars?: number
        }
        Relationships: [
          {
            foreignKeyName: "reviews_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_customizations: {
        Row: {
          backdrop: string
          badge: string
          extras: string[]
          frame: string
          shop_name: string
          theme: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          backdrop?: string
          badge?: string
          extras?: string[]
          frame?: string
          shop_name?: string
          theme?: string
          user_id: string
        }
        Update: {
          backdrop?: string
          badge?: string
          extras?: string[]
          frame?: string
          shop_name?: string
          theme?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      apply_creator_code: { Args: { creator_code: string }; Returns: undefined }
      attach_dispute_proof: {
        Args: { proof_path: string; target_order: string }
        Returns: undefined
      }
      award_community_rewards: { Args: { kind: string }; Returns: number }
      creator_withdraw: { Args: { cents: number; key: string }; Returns: Json }
      demo_checkout: { Args: { key: string }; Returns: Json }
      enroll_creator: { Args: Record<PropertyKey, never>; Returns: string }
      flag_user: {
        Args: { flagged: boolean; target_user: string }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      order_action: {
        Args: { action: string; order_id: string; reason?: string }
        Returns: Json
      }
      process_order_deadline: { Args: { target_order: string }; Returns: Json }
      resolve_dispute: {
        Args: { action: string; target_order: string; written_decision: string }
        Returns: undefined
      }
      save_social_links: { Args: { links: Json }; Returns: undefined }
      seller_badges: { Args: { target_seller: string }; Returns: Json }
      settle_escrow: {
        Args: {
          description: string
          refund_amount: number
          seller_amount: number
          target_order: string
        }
        Returns: undefined
      }
      wallet_action: {
        Args: { action: string; cents: number; key: string }
        Returns: Json
      }
      wallet_balances: { Args: Record<PropertyKey, never>; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "creator" | "user"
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
      app_role: ["admin", "creator", "user"],
    },
  },
} as const
