/*
  # Remove email column from faq_questions table

  1. Changes
    - Remove `email` column from `faq_questions` table
    - Update table comment to reflect fully anonymous nature
  
  2. Security
    - Maintains existing RLS policies
    - No impact on anonymity (actually improves it)
*/

-- Remove the email column entirely from faq_questions table
ALTER TABLE faq_questions DROP COLUMN IF EXISTS email;

-- Update table comment to reflect that it's now fully anonymous
COMMENT ON TABLE faq_questions IS 'Stores user-submitted FAQ questions - fully anonymous, no personal data collected';