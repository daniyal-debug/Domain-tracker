export interface Database {
  public: {
    Tables: {
      domains: {
        Row: {
          id: string
          user_id: string
          domain_name: string
          ssl_expiry: string | null
          domain_expiry: string | null
          last_checked: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          domain_name: string
          ssl_expiry?: string | null
          domain_expiry?: string | null
          last_checked?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          domain_name?: string
          ssl_expiry?: string | null
          domain_expiry?: string | null
          last_checked?: string
          created_at?: string
        }
      }
      user_subscriptions: {
        Row: {
          id: string
          user_id: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          plan_type: 'free' | 'paid'
          status: 'active' | 'inactive' | 'cancelled'
          current_period_end: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          plan_type?: 'free' | 'paid'
          status?: 'active' | 'inactive' | 'cancelled'
          current_period_end?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          plan_type?: 'free' | 'paid'
          status?: 'active' | 'inactive' | 'cancelled'
          current_period_end?: string | null
          created_at?: string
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