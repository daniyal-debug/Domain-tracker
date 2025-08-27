/*
# Domain & SSL Expiry Tracker Schema

1. New Tables
   - `domains`
     - `id` (uuid, primary key)
     - `user_id` (uuid, foreign key to auth.users)
     - `domain_name` (text, domain to monitor)
     - `ssl_expiry` (timestamptz, SSL certificate expiry date)
     - `domain_expiry` (timestamptz, domain registration expiry date)
     - `last_checked` (timestamptz, last monitoring check)
     - `created_at` (timestamptz, record creation time)

   - `user_subscriptions`
     - `id` (uuid, primary key)
     - `user_id` (uuid, foreign key to auth.users)
     - `stripe_customer_id` (text, Stripe customer ID)
     - `stripe_subscription_id` (text, Stripe subscription ID)
     - `plan_type` (text, free or paid plan)
     - `status` (text, subscription status)
     - `current_period_end` (timestamptz, subscription end date)
     - `created_at` (timestamptz, record creation time)

2. Security
   - Enable RLS on both tables
   - Add policies for authenticated users to access their own data
   - Ensure users can only see their own domains and subscription info

3. Indexes
   - Add indexes for efficient queries on user_id and domain monitoring
*/

CREATE TABLE IF NOT EXISTS domains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  domain_name text NOT NULL,
  ssl_expiry timestamptz,
  domain_expiry timestamptz,
  last_checked timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, domain_name)
);

CREATE TABLE IF NOT EXISTS user_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  stripe_customer_id text,
  stripe_subscription_id text,
  plan_type text DEFAULT 'free' CHECK (plan_type IN ('free', 'paid')),
  status text DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'cancelled')),
  current_period_end timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for domains table
CREATE POLICY "Users can view own domains"
  ON domains
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own domains"
  ON domains
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own domains"
  ON domains
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own domains"
  ON domains
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for user_subscriptions table
CREATE POLICY "Users can view own subscription"
  ON user_subscriptions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own subscription"
  ON user_subscriptions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own subscription"
  ON user_subscriptions
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_domains_user_id ON domains(user_id);
CREATE INDEX IF NOT EXISTS idx_domains_expiry ON domains(ssl_expiry, domain_expiry);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_stripe ON user_subscriptions(stripe_customer_id, stripe_subscription_id);

-- Function to create default subscription for new users
CREATE OR REPLACE FUNCTION create_user_subscription()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_subscriptions (user_id, plan_type, status)
  VALUES (NEW.id, 'free', 'active');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically create subscription for new users
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION create_user_subscription();