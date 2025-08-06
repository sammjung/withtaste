export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      models: {
        Row: {
          id: string
          name: string
          display_name: string
          organization: string
          logo_url: string | null
          description: string | null
          website_url: string | null
          category: string
          active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          display_name: string
          organization: string
          logo_url?: string | null
          description?: string | null
          website_url?: string | null
          category?: string
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          display_name?: string
          organization?: string
          logo_url?: string | null
          description?: string | null
          website_url?: string | null
          category?: string
          active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      battles: {
        Row: {
          id: string
          prompt: string
          website_a_url: string
          website_b_url: string
          website_c_url: string | null
          website_d_url: string | null
          category: string
          active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          prompt: string
          website_a_url: string
          website_b_url: string
          website_c_url?: string | null
          website_d_url?: string | null
          category?: string
          active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          prompt?: string
          website_a_url?: string
          website_b_url?: string
          website_c_url?: string | null
          website_d_url?: string | null
          category?: string
          active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      battle_models: {
        Row: {
          id: string
          battle_id: string
          model_id: string
          url_index: string
        }
        Insert: {
          id?: string
          battle_id: string
          model_id: string
          url_index: string
        }
        Update: {
          id?: string
          battle_id?: string
          model_id?: string
          url_index?: string
        }
      }
      votes: {
        Row: {
          id: string
          battle_id: string
          winner_model_id: string
          loser_model_id: string
          ip_hash: string | null
          user_agent: string | null
          session_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          battle_id: string
          winner_model_id: string
          loser_model_id: string
          ip_hash?: string | null
          user_agent?: string | null
          session_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          battle_id?: string
          winner_model_id?: string
          loser_model_id?: string
          ip_hash?: string | null
          user_agent?: string | null
          session_id?: string | null
          created_at?: string
        }
      }
      elo_ratings: {
        Row: {
          id: string
          model_id: string
          rating: number
          games_played: number
          wins: number
          losses: number
          win_rate: number
          uncertainty: number
          updated_at: string
        }
        Insert: {
          id?: string
          model_id: string
          rating?: number
          games_played?: number
          wins?: number
          losses?: number
          win_rate?: number
          uncertainty?: number
          updated_at?: string
        }
        Update: {
          id?: string
          model_id?: string
          rating?: number
          games_played?: number
          wins?: number
          losses?: number
          win_rate?: number
          uncertainty?: number
          updated_at?: string
        }
      }
      users: {
        Row: {
          id: string
          email: string
          name: string | null
          role: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          name?: string | null
          role?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string | null
          role?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}