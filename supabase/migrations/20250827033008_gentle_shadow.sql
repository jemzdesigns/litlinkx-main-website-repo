/*
  # Make FAQ questions fully anonymous
  
  This migration ensures that:
  1. The email field is optional (already nullable)
  2. Anonymous users can easily submit questions
  3. Policies are optimized for anonymous access
*/

-- Ensure the email field has a proper default
ALTER TABLE faq_questions 
ALTER COLUMN email DROP NOT NULL;

-- Add a comment to clarify the table's purpose
COMMENT ON TABLE faq_questions IS 'Stores user-submitted FAQ questions - fully anonymous, email optional';
COMMENT ON COLUMN faq_questions.email IS 'Optional email for follow-up - not required for submission';

-- Ensure we have the right policies for anonymous access
DROP POLICY IF EXISTS "Allow anon insert faq_questions" ON faq_questions;
DROP POLICY IF EXISTS "Allow auth select faq_questions" ON faq_questions;

-- Create clean policies for anonymous question submission
CREATE POLICY "Enable anonymous question submission"
ON faq_questions
FOR INSERT
TO anon
WITH CHECK (true);

CREATE POLICY "Allow authenticated users to read questions"
ON faq_questions
FOR SELECT
TO authenticated
USING (true);

-- Make sure RLS is enabled
ALTER TABLE faq_questions ENABLE ROW LEVEL SECURITY;