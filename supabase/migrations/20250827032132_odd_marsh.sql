/*
  # Fix RLS policy for faq_questions table

  1. Security Changes
    - Drop existing problematic policies
    - Create simple INSERT policy for anonymous users
    - Create SELECT policy for authenticated users

  This migration fixes the "new row violates row-level security policy" error
  by ensuring anonymous users can submit FAQ questions.
*/

-- Drop any existing policies that might be conflicting
DROP POLICY IF EXISTS "faq_questions_anon_insert_policy" ON public.faq_questions;
DROP POLICY IF EXISTS "faq_questions_auth_select_policy" ON public.faq_questions;
DROP POLICY IF EXISTS "Allow public insert for faq_questions" ON public.faq_questions;
DROP POLICY IF EXISTS "Enable insert access for anon users" ON public.faq_questions;

-- Create a simple INSERT policy for anonymous users
CREATE POLICY "Allow anon insert faq_questions" 
ON public.faq_questions 
FOR INSERT 
TO anon 
WITH CHECK (true);

-- Create SELECT policy for authenticated users
CREATE POLICY "Allow auth select faq_questions" 
ON public.faq_questions 
FOR SELECT 
TO authenticated 
USING (true);

-- Ensure RLS is enabled
ALTER TABLE public.faq_questions ENABLE ROW LEVEL SECURITY;