/*
  # Reset FAQ Questions RLS Policies

  This migration completely resets the RLS policies for the faq_questions table
  to fix the "new row violates row-level security policy" error.

  1. Drop all existing policies
  2. Create clean, simple policies for anon INSERT and authenticated SELECT
  3. Ensure proper permissions alignment
*/

-- Drop all existing policies on faq_questions table
DROP POLICY IF EXISTS "Allow authenticated read of questions" ON faq_questions;
DROP POLICY IF EXISTS "Enable insert access for anon users" ON faq_questions;
DROP POLICY IF EXISTS "Allow public insert on faq_questions" ON faq_questions;

-- Ensure RLS is enabled
ALTER TABLE faq_questions ENABLE ROW LEVEL SECURITY;

-- Create simple INSERT policy for anonymous users
CREATE POLICY "Allow anon insert on faq_questions"
  ON faq_questions
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Create SELECT policy for authenticated users
CREATE POLICY "Allow authenticated read on faq_questions"
  ON faq_questions
  FOR SELECT
  TO authenticated
  USING (true);