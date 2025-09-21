/*
  # RLS Verification and Troubleshooting Script
  
  Run these queries manually in your Supabase SQL editor to verify
  the RLS policies are working correctly.
*/

-- 1. Verify RLS is enabled on the table
SELECT 
    tablename,
    rowsecurity as rls_enabled,
    case when rowsecurity then '✅ RLS Enabled' else '❌ RLS Disabled' end as status
FROM pg_tables 
WHERE tablename = 'faq_questions' AND schemaname = 'public';

-- 2. List all current policies with details
SELECT 
    schemaname,
    tablename,
    policyname,
    roles,
    cmd as operation,
    permissive,
    qual as using_condition,
    with_check as with_check_condition
FROM pg_policies 
WHERE tablename = 'faq_questions' AND schemaname = 'public'
ORDER BY cmd, policyname;

-- 3. Check table permissions for anon role
SELECT 
    grantee,
    privilege_type,
    is_grantable
FROM information_schema.role_table_grants
WHERE table_name = 'faq_questions' 
    AND table_schema = 'public'
    AND grantee = 'anon';

-- 4. Verify table structure
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'faq_questions' 
    AND table_schema = 'public'
ORDER BY ordinal_position;

-- 5. Test policy evaluation (run as different users)
-- Note: You'll need to test these in your application or with different auth contexts

/*
-- TEST CASE 1: Anonymous Insert (should work)
-- Set auth context to anon and run:
INSERT INTO faq_questions (question, email) 
VALUES ('Test RLS policy - can anon insert?', 'test@example.com');

-- TEST CASE 2: Anonymous Select (should fail/return nothing if no policy)
-- Set auth context to anon and run:
SELECT * FROM faq_questions LIMIT 1;

-- TEST CASE 3: Authenticated Select (should work)  
-- Set auth context to authenticated user and run:
SELECT * FROM faq_questions LIMIT 5;

-- CLEANUP: Remove test data
DELETE FROM faq_questions WHERE question LIKE '%Test RLS policy%';
*/

-- 6. Common troubleshooting queries
-- Check for conflicting policies
SELECT 
    policyname,
    cmd,
    roles,
    qual,
    with_check,
    case 
        when cmd = 'INSERT' and roles::text LIKE '%anon%' then '✅ INSERT policy for anon'
        when cmd = 'SELECT' and roles::text LIKE '%authenticated%' then '✅ SELECT policy for auth'
        else '⚠️ Check this policy'
    end as policy_check
FROM pg_policies 
WHERE tablename = 'faq_questions';

-- 7. Check if there are any other tables with working anon INSERT policies
SELECT DISTINCT 
    tablename,
    cmd,
    roles
FROM pg_policies 
WHERE roles::text LIKE '%anon%' 
    AND cmd = 'INSERT'
    AND schemaname = 'public'
ORDER BY tablename;