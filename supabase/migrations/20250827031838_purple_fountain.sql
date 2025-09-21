/*
  # Comprehensive RLS Fix for faq_questions Table
  
  This migration completely resets and fixes RLS policies for the faq_questions table
  to allow anonymous users to insert questions while maintaining security.
  
  ## Changes Made:
  1. Disable RLS temporarily to clear all policies
  2. Drop all existing policies completely
  3. Re-enable RLS with fresh configuration  
  4. Create new policies with correct syntax for anon users
  5. Include verification queries for testing
  
  ## Security Model:
  - Anonymous users: Can INSERT new questions
  - Authenticated users: Can SELECT all questions (admin access)
*/

-- Step 1: Temporarily disable RLS to ensure clean slate
ALTER TABLE faq_questions DISABLE ROW LEVEL SECURITY;

-- Step 2: Drop ALL existing policies (this ensures complete cleanup)
DO $$
DECLARE
    policy_record RECORD;
BEGIN
    FOR policy_record IN 
        SELECT policyname 
        FROM pg_policies 
        WHERE tablename = 'faq_questions' AND schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON faq_questions', policy_record.policyname);
    END LOOP;
END $$;

-- Step 3: Re-enable RLS with fresh start
ALTER TABLE faq_questions ENABLE ROW LEVEL SECURITY;

-- Step 4: Create INSERT policy for anonymous users
-- This is the critical policy that allows form submissions
CREATE POLICY "faq_questions_anon_insert_policy" 
ON faq_questions
FOR INSERT 
TO anon
WITH CHECK (true);

-- Step 5: Create SELECT policy for authenticated users (admin access)
CREATE POLICY "faq_questions_auth_select_policy"
ON faq_questions  
FOR SELECT
TO authenticated
USING (true);

-- Step 6: Verify the policies were created correctly
-- (These are informational queries, not executed during migration)

/*
-- VERIFICATION QUERIES (Run these manually to verify):

-- 1. Check if RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'faq_questions' AND schemaname = 'public';

-- 2. List all current policies
SELECT schemaname, tablename, policyname, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'faq_questions' AND schemaname = 'public';

-- 3. Test anonymous insert capability (run this as anon user)
-- INSERT INTO faq_questions (question, email) VALUES ('Test question?', 'test@example.com');

-- 4. Verify row was inserted
-- SELECT COUNT(*) FROM faq_questions WHERE question = 'Test question?';
*/

-- Step 7: Grant necessary permissions to anon role
GRANT INSERT ON faq_questions TO anon;
GRANT USAGE ON SCHEMA public TO anon;

-- Step 8: Ensure sequence permissions (for auto-incrementing IDs if needed)
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO anon;