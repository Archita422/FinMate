/*
  # FinMate Database Schema

  ## Overview
  Creates the complete database structure for the FinMate financial advisory application.

  ## New Tables
  
  ### 1. `profiles`
  Extended user profile information linked to auth.users
  - `id` (uuid, primary key) - Links to auth.users.id
  - `username` (text, unique) - Display name
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last profile update
  
  ### 2. `transactions`
  Financial transactions uploaded by users
  - `id` (uuid, primary key) - Unique transaction identifier
  - `user_id` (uuid, foreign key) - Links to profiles
  - `date` (date) - Transaction date
  - `description` (text) - Transaction description
  - `amount` (decimal) - Transaction amount
  - `category` (text) - Spending category (Mandatory/Utility, Non-mandatory, Luxury, Investment/Savings, Travel)
  - `is_ai_classified` (boolean) - Whether AI auto-categorized this transaction
  - `created_at` (timestamptz) - Record creation timestamp
  
  ### 3. `risk_profiles`
  User risk assessment data
  - `id` (uuid, primary key) - Unique profile identifier
  - `user_id` (uuid, foreign key) - Links to profiles
  - `age` (integer) - User age
  - `income` (decimal) - Monthly income
  - `emi_burden` (decimal) - Monthly EMI payments
  - `dependents` (integer) - Number of dependents
  - `employment_type` (text) - Employment status
  - `emergency_fund_months` (integer) - Emergency fund coverage in months
  - `investment_horizon` (integer) - Investment timeframe in years
  - `growth_preference` (text) - Risk appetite (Conservative/Moderate/Aggressive)
  - `risk_score` (integer) - Calculated risk score (0-100)
  - `created_at` (timestamptz) - Profile creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 4. `advisory_adjustments`
  User's spending adjustment preferences
  - `id` (uuid, primary key) - Unique adjustment identifier
  - `user_id` (uuid, foreign key) - Links to profiles
  - `category` (text) - Spending category
  - `trim_percentage` (decimal) - Percentage to reduce spending
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  - Enable RLS on all tables
  - Users can only access their own data
  - All policies check authentication and ownership
  
  ## Important Notes
  1. All tables use UUID primary keys for security
  2. Timestamps use timestamptz for timezone awareness
  3. Foreign keys ensure referential integrity
  4. Default values prevent null issues
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date date NOT NULL,
  description text NOT NULL,
  amount decimal(12, 2) NOT NULL,
  category text NOT NULL,
  is_ai_classified boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transactions"
  ON transactions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transactions"
  ON transactions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own transactions"
  ON transactions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create risk_profiles table
CREATE TABLE IF NOT EXISTS risk_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  age integer NOT NULL,
  income decimal(12, 2) NOT NULL,
  emi_burden decimal(12, 2) DEFAULT 0,
  dependents integer DEFAULT 0,
  employment_type text NOT NULL,
  emergency_fund_months integer DEFAULT 0,
  investment_horizon integer NOT NULL,
  growth_preference text NOT NULL,
  risk_score integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE risk_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own risk profile"
  ON risk_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own risk profile"
  ON risk_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own risk profile"
  ON risk_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own risk profile"
  ON risk_profiles FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create advisory_adjustments table
CREATE TABLE IF NOT EXISTS advisory_adjustments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  category text NOT NULL,
  trim_percentage decimal(5, 2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, category)
);

ALTER TABLE advisory_adjustments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own adjustments"
  ON advisory_adjustments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own adjustments"
  ON advisory_adjustments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own adjustments"
  ON advisory_adjustments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own adjustments"
  ON advisory_adjustments FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
CREATE INDEX IF NOT EXISTS idx_risk_profiles_user_id ON risk_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_advisory_adjustments_user_id ON advisory_adjustments(user_id);