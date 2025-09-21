/*
  # Create LitBand Pre-Orders Table

  1. New Tables
    - `litband_preorders`
      - `id` (uuid, primary key)
      - `name` (text, required)
      - `email` (text, required, unique per order)
      - `phone` (text, optional)
      - `shipping_address` (text, required)
      - `city` (text, required)  
      - `state` (text, required)
      - `postal_code` (text, required)
      - `country` (text, required, default 'United States')
      - `litband_model` (text, required, check constraint)
      - `color_preference` (text, optional)
      - `engraving_text` (text, optional, max 50 chars)
      - `quantity` (integer, required, min 1, max 5)
      - `early_bird_discount` (boolean, default false)
      - `referral_source` (text, optional)
      - `special_requests` (text, optional)
      - `submitted_at` (timestamptz, auto-generated)
      - `status` (text, default 'pre_order')

  2. Security
    - Enable RLS on `litband_preorders` table
    - Add policy for public inserts (anonymous pre-orders)
    - Add policy for authenticated reads (admin access)

  3. Indexes
    - Index on email for lookups
    - Index on status for filtering
    - Index on submitted_at for chronological sorting
    - Index on litband_model for inventory tracking
*/

CREATE TABLE IF NOT EXISTS litband_preorders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  shipping_address text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  postal_code text NOT NULL,
  country text NOT NULL DEFAULT 'United States',
  litband_model text NOT NULL,
  color_preference text,
  engraving_text text,
  quantity integer NOT NULL DEFAULT 1,
  early_bird_discount boolean DEFAULT false,
  referral_source text,
  special_requests text,
  submitted_at timestamptz DEFAULT now(),
  status text DEFAULT 'pre_order'
);

-- Add constraints
ALTER TABLE litband_preorders 
ADD CONSTRAINT litband_preorders_model_check 
CHECK (litband_model IN ('pro', 'elite', 'signature'));

ALTER TABLE litband_preorders 
ADD CONSTRAINT litband_preorders_quantity_check 
CHECK (quantity >= 1 AND quantity <= 5);

ALTER TABLE litband_preorders 
ADD CONSTRAINT litband_preorders_status_check 
CHECK (status IN ('pre_order', 'production_queue', 'shipped', 'delivered', 'cancelled'));

ALTER TABLE litband_preorders 
ADD CONSTRAINT litband_preorders_engraving_length_check 
CHECK (char_length(engraving_text) <= 50);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_litband_preorders_email 
ON litband_preorders (email);

CREATE INDEX IF NOT EXISTS idx_litband_preorders_status 
ON litband_preorders (status);

CREATE INDEX IF NOT EXISTS idx_litband_preorders_submitted_at 
ON litband_preorders (submitted_at DESC);

CREATE INDEX IF NOT EXISTS idx_litband_preorders_model 
ON litband_preorders (litband_model);

-- Enable Row Level Security
ALTER TABLE litband_preorders ENABLE ROW LEVEL SECURITY;

-- Allow anonymous users to submit pre-orders
CREATE POLICY "Allow public insert on litband_preorders"
ON litband_preorders
FOR INSERT
TO anon
WITH CHECK (true);

-- Allow authenticated users to read all pre-orders (for admin dashboard)
CREATE POLICY "Allow authenticated read on litband_preorders"
ON litband_preorders
FOR SELECT
TO authenticated
USING (true);