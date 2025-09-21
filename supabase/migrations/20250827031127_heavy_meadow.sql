/*
  # Fix FAQ Questions RLS Policy

  1. Security Updates
    - Drop existing INSERT policy for faq_questions
    - Create new INSERT policy that explicitly allows anonymous users
    - Ensure the with_check condition allows all valid inserts

  This resolves the "new row violates row-level security policy" error when submitting FAQ questions.
*/

-- Drop existing INSERT policy if it exists
DROP POLICY IF EXISTS "Allow anon insert of questions" ON faq_questions;
DROP POLICY IF EXISTS "Allow public insert on faq_questions" ON faq_questions;

-- Create new INSERT policy for anonymous users
CREATE POLICY "Enable insert access for anon users" 
  ON faq_questions 
  FOR INSERT 
  TO anon 
  WITH CHECK (true);

-- Ensure the table has RLS enabled
ALTER TABLE faq_questions ENABLE ROW LEVEL SECURITY;