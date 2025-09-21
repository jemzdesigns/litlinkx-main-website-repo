/*
  # Fix RLS policy for FAQ questions submission

  1. Security Changes
    - Drop existing INSERT policy for faq_questions table
    - Create new INSERT policy that allows anonymous users to submit questions
    - This aligns with other tables like contact_submissions, investor_inquiries, etc.

  The issue was that the INSERT policy was set for 'public' role but the frontend 
  is making requests as 'anon' role, causing RLS violations.
*/

-- Drop the existing INSERT policy that uses 'public' role
DROP POLICY IF EXISTS "Allow public insert of questions" ON faq_questions;

-- Create new INSERT policy for anonymous users (consistent with other tables)
CREATE POLICY "Allow anon insert of questions"
  ON faq_questions
  FOR INSERT
  TO anon
  WITH CHECK (true);