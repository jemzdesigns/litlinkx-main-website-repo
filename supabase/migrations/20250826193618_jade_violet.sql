/*
  # Database Schema for LitLinkX Landing Page

  1. New Tables
    - `investor_inquiries`
      - `id` (uuid, primary key)
      - `name` (text, required)
      - `email` (text, required)
      - `contact_number` (text, required)
      - `investment_amount` (numeric, required)
      - `message` (text, optional)
      - `submitted_at` (timestamp with timezone, default now)
      - `status` (text, default 'new')
    
    - `venue_inquiries`
      - `id` (uuid, primary key)
      - `venue_name` (text, required)
      - `contact_person` (text, required)
      - `email` (text, required)
      - `phone` (text, required)
      - `venue_capacity` (integer, required)
      - `location` (text, required)
      - `additional_requirements` (text, optional)
      - `submitted_at` (timestamp with timezone, default now)
      - `status` (text, default 'new')
    
    - `contact_submissions`
      - `id` (uuid, primary key)
      - `name` (text, required)
      - `email` (text, required)
      - `subject` (text, required)
      - `message` (text, required)
      - `submitted_at` (timestamp with timezone, default now)
      - `status` (text, default 'new')

  2. Security
    - Enable RLS on all tables
    - Add policies for public insert access (forms)
    - Add policies for authenticated admin access (management)
*/

-- Create investor_inquiries table
CREATE TABLE IF NOT EXISTS investor_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  contact_number TEXT NOT NULL,
  investment_amount NUMERIC NOT NULL,
  message TEXT,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'closed'))
);

-- Create venue_inquiries table
CREATE TABLE IF NOT EXISTS venue_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  venue_capacity INTEGER NOT NULL,
  location TEXT NOT NULL,
  additional_requirements TEXT,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'approved', 'rejected'))
);

-- Create contact_submissions table
CREATE TABLE IF NOT EXISTS contact_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'responded', 'closed'))
);

-- Enable Row Level Security
ALTER TABLE investor_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE venue_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

-- Create policies for public form submissions
CREATE POLICY "Allow public insert on investor_inquiries"
  ON investor_inquiries
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public insert on venue_inquiries"
  ON venue_inquiries
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public insert on contact_submissions"
  ON contact_submissions
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Create policies for authenticated users (admin access)
CREATE POLICY "Allow authenticated read on investor_inquiries"
  ON investor_inquiries
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated read on venue_inquiries"
  ON venue_inquiries
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated read on contact_submissions"
  ON contact_submissions
  FOR SELECT
  TO authenticated
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_investor_inquiries_email ON investor_inquiries(email);
CREATE INDEX IF NOT EXISTS idx_investor_inquiries_submitted_at ON investor_inquiries(submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_investor_inquiries_status ON investor_inquiries(status);

CREATE INDEX IF NOT EXISTS idx_venue_inquiries_email ON venue_inquiries(email);
CREATE INDEX IF NOT EXISTS idx_venue_inquiries_submitted_at ON venue_inquiries(submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_venue_inquiries_status ON venue_inquiries(status);

CREATE INDEX IF NOT EXISTS idx_contact_submissions_email ON contact_submissions(email);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_submitted_at ON contact_submissions(submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_submissions_status ON contact_submissions(status);