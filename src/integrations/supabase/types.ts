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
      broadcasts: {
        Row: {
          audience: string
          body: string
          created_at: string
          created_by: string
          deep_link: string | null
          email_failed: number
          email_sent: number
          email_status: string
          error: string | null
          id: string
          image_url: string | null
          push_failed: number
          push_sent: number
          scheduled_at: string | null
          sent_at: string | null
          status: string
          target_user_ids: string[]
          title: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          body: string
          created_at?: string
          created_by: string
          deep_link?: string | null
          email_failed?: number
          email_sent?: number
          email_status?: string
          error?: string | null
          id?: string
          image_url?: string | null
          push_failed?: number
          push_sent?: number
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string
          target_user_ids?: string[]
          title: string
        }
        Update: {
          audience?: string
          body?: string
          created_at?: string
          created_by?: string
          deep_link?: string | null
          email_failed?: number
          email_sent?: number
          email_status?: string
          error?: string | null
          id?: string
          image_url?: string | null
          push_failed?: number
          push_sent?: number
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string
          target_user_ids?: string[]
          title?: string
        }
        Relationships: []
      }
      challenge_completions: {
        Row: {
          challenge_id: string
          completed_at: string
          id: string
          post_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          completed_at?: string
          id?: string
          post_id?: string | null
          user_id: string
        }
        Update: {
          challenge_id?: string
          completed_at?: string
          id?: string
          post_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_completions_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_completions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          created_at: string
          description: string
          emoji: string | null
          ends_at: string | null
          id: string
          key: string
          kind: string
          points: number
          starts_at: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          emoji?: string | null
          ends_at?: string | null
          id?: string
          key: string
          kind: string
          points?: number
          starts_at?: string
          title: string
        }
        Update: {
          created_at?: string
          description?: string
          emoji?: string | null
          ends_at?: string | null
          id?: string
          key?: string
          kind?: string
          points?: number
          starts_at?: string
          title?: string
        }
        Relationships: []
      }
      comments: {
        Row: {
          content: string
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          content?: string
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
          {
            foreignKeyName: "comments_post_id_posts_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_invites: {
        Row: {
          conversation_id: string
          created_at: string
          created_by: string
          expires_at: string | null
          id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          created_at?: string
          created_by: string
          expires_at?: string | null
          id?: string
          token: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          created_by?: string
          expires_at?: string | null
          id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_invites_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_members: {
        Row: {
          conversation_id: string
          joined_at: string
          last_read_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          joined_at?: string
          last_read_at?: string
          user_id: string
        }
        Update: {
          conversation_id?: string
          joined_at?: string
          last_read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_members_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          avatar_url: string | null
          code: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          is_group: boolean
          last_message_at: string
          name: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          code?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          is_group?: boolean
          last_message_at?: string
          name?: string | null
        }
        Update: {
          avatar_url?: string | null
          code?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          is_group?: boolean
          last_message_at?: string
          name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      device_tokens: {
        Row: {
          created_at: string
          id: string
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          platform?: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      follows: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          follower_id: string
          following_id: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          following_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follows_following_id_fkey"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      heart_alarms: {
        Row: {
          acknowledged_at: string | null
          created_at: string
          id: string
          kind: string
          post_id: string | null
          read_at: string | null
          receiver_id: string
          reveal_post_id: string | null
          revealed_at: string | null
          sender_id: string | null
          virtual_sender_id: string | null
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          created_at?: string
          id?: string
          kind?: string
          post_id?: string | null
          read_at?: string | null
          receiver_id: string
          reveal_post_id?: string | null
          revealed_at?: string | null
          sender_id?: string | null
          virtual_sender_id?: string | null
        }
        Update: {
          acknowledged_at?: string | null
          created_at?: string
          id?: string
          kind?: string
          post_id?: string | null
          read_at?: string | null
          receiver_id?: string
          reveal_post_id?: string | null
          revealed_at?: string | null
          sender_id?: string | null
          virtual_sender_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "heart_alarms_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "heart_alarms_reveal_post_id_fkey"
            columns: ["reveal_post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "heart_alarms_virtual_sender_id_fkey"
            columns: ["virtual_sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      heart_ring_quota: {
        Row: {
          created_at: string
          ring_date: string
          updated_at: string
          used: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ring_date: string
          updated_at?: string
          used?: number
          user_id: string
        }
        Update: {
          created_at?: string
          ring_date?: string
          updated_at?: string
          used?: number
          user_id?: string
        }
        Relationships: []
      }
      heartlink_ring_events: {
        Row: {
          alarm_id: string
          claimed_by: string | null
          created_at: string
          id: string
          ring_link_id: string
          visitor_id: string
        }
        ComputedFields: never
        Insert: {
          alarm_id: string
          claimed_by?: string | null
          created_at?: string
          id?: string
          ring_link_id: string
          visitor_id: string
        }
        Update: {
          alarm_id?: string
          claimed_by?: string | null
          created_at?: string
          id?: string
          ring_link_id?: string
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "heartlink_ring_events_alarm_id_fkey"
            columns: ["alarm_id"]
            isOneToOne: false
            referencedRelation: "heart_alarms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "heartlink_ring_events_ring_link_id_fkey"
            columns: ["ring_link_id"]
            isOneToOne: false
            referencedRelation: "ring_links"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_consents: {
        Row: {
          accepted_at: string
          document_version: string
          id: string
          privacy_policy_version: string
          terms_version: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          document_version: string
          id?: string
          privacy_policy_version: string
          terms_version: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          accepted_at?: string
          document_version?: string
          id?: string
          privacy_policy_version?: string
          terms_version?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      likes: {
        Row: {
          created_at: string
          post_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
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
          {
            foreignKeyName: "likes_post_id_posts_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          border_style: string | null
          caption: string | null
          created_at: string
          free_comments_remaining: number
          id: string
          media_type: string
          media_url: string
          music_provider: string | null
          music_title: string | null
          music_url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          border_style?: string | null
          caption?: string | null
          created_at?: string
          free_comments_remaining?: number
          id?: string
          media_type?: string
          media_url: string
          music_provider?: string | null
          music_title?: string | null
          music_url?: string | null
          user_id: string
        }
        Update: {
          border_style?: string | null
          caption?: string | null
          created_at?: string
          free_comments_remaining?: number
          id?: string
          media_type?: string
          media_url?: string
          music_provider?: string | null
          music_title?: string | null
          music_url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "posts_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          bonus_comments: number | null
          bonus_followers: number
          bonus_likes_per_post: number
          border_style: string | null
          created_at: string
          display_name: string | null
          id: string
          is_support: boolean
          last_ring_date: string | null
          onboarded: boolean
          phone: string | null
          points: number
          ring_streak: number
          tour_done: boolean
          updated_at: string
          username: string
          vibes: string[]
          welcome_ring_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          bonus_comments?: number | null
          bonus_followers?: number
          bonus_likes_per_post?: number
          border_style?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          is_support?: boolean
          last_ring_date?: string | null
          onboarded?: boolean
          phone?: string | null
          points?: number
          ring_streak?: number
          tour_done?: boolean
          updated_at?: string
          username: string
          vibes?: string[]
          welcome_ring_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          bonus_comments?: number | null
          bonus_followers?: number
          bonus_likes_per_post?: number
          border_style?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          is_support?: boolean
          last_ring_date?: string | null
          onboarded?: boolean
          phone?: string | null
          points?: number
          ring_streak?: number
          tour_done?: boolean
          updated_at?: string
          username?: string
          vibes?: string[]
          welcome_ring_at?: string | null
        }
        Relationships: []
      }
      ring_links: {
        Row: {
          claimed_at: string | null
          claimed_by: string | null
          contact_name: string | null
          created_at: string
          id: string
          message: string | null
          opened_at: string | null
          sender_id: string
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string | null
          claimed_by?: string | null
          contact_name?: string | null
          created_at?: string
          id?: string
          message?: string | null
          opened_at?: string | null
          sender_id: string
          token?: string
          updated_at?: string
        }
        Update: {
          claimed_at?: string | null
          claimed_by?: string | null
          contact_name?: string | null
          created_at?: string
          id?: string
          message?: string | null
          opened_at?: string | null
          sender_id?: string
          token?: string
          updated_at?: string
        }
        Relationships: []
      }
      stories: {
        Row: {
          caption: string | null
          created_at: string
          expires_at: string
          id: string
          media_type: string
          media_url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          media_type: string
          media_url: string
          user_id: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          media_type?: string
          media_url?: string
          user_id?: string
        }
        Relationships: []
      }
      story_likes: {
        Row: {
          created_at: string
          story_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          story_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          story_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_likes_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      story_views: {
        Row: {
          story_id: string
          viewed_at: string
          viewer_id: string
        }
        ComputedFields: never
        Insert: {
          story_id: string
          viewed_at?: string
          viewer_id: string
        }
        Update: {
          story_id?: string
          viewed_at?: string
          viewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_views_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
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
      acknowledge_heart_alarm: {
        Args: { _alarm_id: string }
        Returns: undefined
      }
      add_conversation_member: {
        Args: { _conv: string; _user: string }
        Returns: undefined
      }
      admin_seed_support_profiles: {
        Args: { _count?: number }
        Returns: number
      }
      admin_send_support_message: {
        Args: {
          _content: string
          _conversation_id: string
          _support_id: string
        }
        Returns: string
      }
      admin_update_bonuses: {
        Args: {
          _bonus_comments: number
          _bonus_followers: number
          _bonus_likes_per_post: number
          _user_id: string
        }
        Returns: undefined
      }
      admin_update_support_profile: {
        Args: {
          _avatar_url: string
          _bio: string
          _display_name: string
          _id: string
        }
        Returns: undefined
      }
      bump_ring_streak: { Args: Record<PropertyKey, never>; Returns: number }
      claim_heartlink_ring: {
        Args: { _token: string; _visitor_id: string }
        Returns: string
      }
      claim_ring_link: { Args: { _token: string }; Returns: string }
      complete_challenge: {
        Args: { _key: string; _post_id: string }
        Returns: undefined
      }
      complete_tour: { Args: Record<PropertyKey, never>; Returns: undefined }
      create_conversation: {
        Args: { _is_group: boolean; _member_ids: string[]; _name: string }
        Returns: string
      }
      create_conversation_invite: { Args: { _conv: string }; Returns: string }
      create_ring_link: {
        Args: { _contact_name: string; _message: string }
        Returns: string
      }
      delete_conversation: { Args: { _conv: string }; Returns: undefined }
      ensure_min_heart_alarms: { Args: { _target?: number }; Returns: number }
      gen_conversation_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_ring_link: {
        Args: { _token: string }
        Returns: {
          claimed: boolean
          contact_name: string
          created_at: string
          message: string
          sender_avatar_url: string
          sender_display_name: string
          sender_username: string
          token: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_conversation_creator: {
        Args: { _conv: string; _user: string }
        Returns: boolean
      }
      is_conversation_member: {
        Args: { _conv: string; _user: string }
        Returns: boolean
      }
      join_conversation_by_code: { Args: { _code: string }; Returns: string }
      join_conversation_by_token: { Args: { _token: string }; Returns: string }
      mark_heart_alarms_read: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      match_contacts: {
        Args: { _phones: string[] }
        Returns: {
          avatar_url: string
          display_name: string
          phone: string
          user_id: string
          username: string
        }[]
      }
      normalize_phone: { Args: { _p: string }; Returns: string }
      register_device_token: {
        Args: { p_platform: string; p_token: string }
        Returns: undefined
      }
      remove_conversation_member: {
        Args: { _conv: string; _user: string }
        Returns: undefined
      }
      reveal_heart_alarm: {
        Args: { _alarm_id: string; _post_id: string }
        Returns: string
      }
      ring_heartlink: {
        Args: { _token: string; _visitor_id: string }
        Returns: Json
      }
      ring_user: {
        Args: { _local_date: string; _receiver: string }
        Returns: string
      }
      rings_left_today: { Args: { _local_date: string }; Returns: number }
      send_heart_alarm: {
        Args: { _local_date: string; _post_id: string }
        Returns: string
      }
      start_welcome_ring: { Args: Record<PropertyKey, never>; Returns: string }
      update_conversation_details: {
        Args: {
          _avatar_url: string
          _conv: string
          _description: string
          _name: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
