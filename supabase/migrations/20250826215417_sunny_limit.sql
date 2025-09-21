/*
  # Create FAQ Tables

  1. New Tables
    - `faqs`
      - `id` (uuid, primary key)
      - `question` (text)
      - `answer` (text)
      - `category` (text)
      - `tags` (text array)
      - `helpful_count` (integer)
      - `status` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `faq_questions`
      - `id` (uuid, primary key)
      - `question` (text)
      - `email` (text, optional)
      - `status` (text)
      - `matched_faq_id` (uuid, foreign key)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add public read policy for approved FAQs
    - Add public insert policy for questions
*/

-- Create FAQs table
CREATE TABLE IF NOT EXISTS public.faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  category text DEFAULT 'General',
  tags text[] DEFAULT '{}',
  helpful_count integer DEFAULT 0,
  status text DEFAULT 'approved' CHECK (status IN ('approved', 'archived')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create FAQ questions table
CREATE TABLE IF NOT EXISTS public.faq_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  email text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'answered', 'rejected')),
  matched_faq_id uuid REFERENCES public.faqs(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faq_questions ENABLE ROW LEVEL SECURITY;

-- Policies for FAQs
CREATE POLICY "Allow public read of approved FAQs" ON public.faqs
  FOR SELECT USING (status = 'approved');

CREATE POLICY "Allow authenticated users to update FAQs" ON public.faqs
  FOR ALL USING (auth.role() = 'authenticated');

-- Policies for FAQ questions
CREATE POLICY "Allow public insert of questions" ON public.faq_questions
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow authenticated read of questions" ON public.faq_questions
  FOR SELECT USING (auth.role() = 'authenticated');

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_faqs_status ON public.faqs(status);
CREATE INDEX IF NOT EXISTS idx_faqs_category ON public.faqs(category);
CREATE INDEX IF NOT EXISTS idx_faqs_helpful_count ON public.faqs(helpful_count DESC);
CREATE INDEX IF NOT EXISTS idx_faq_questions_status ON public.faq_questions(status);
CREATE INDEX IF NOT EXISTS idx_faq_questions_created_at ON public.faq_questions(created_at DESC);

-- Insert some sample FAQs
INSERT INTO public.faqs (question, answer, category, tags) VALUES
(
  'What subscription tiers are available?',
  'LitLinkX offers 6 tiers: Free Link ($0/mo), Bronze Vibe Starter ($10/mo), Silver City Hopper ($50/mo), Gold Nightlife Pro ($100-$500/mo), Platinum VIP+ ($600-$900/mo), and Diamond Founders Circle ($1000-$5000/mo). Gold, Platinum, and Diamond are exclusive tiers requiring acceptance.',
  'Subscriptions',
  '{"subscriptions", "tiers", "pricing"}'
),
(
  'What are LitPoints and how do they work?',
  'LitPoints are our reward currency earned through app engagement, venue check-ins, and subscription perks. Use them for drink discounts, skip-the-line access, and exclusive experiences at partner venues.',
  'LitPoints',
  '{"litpoints", "rewards", "venues"}'
),
(
  'How do LitBands work for venue access?',
  'LitBands are NFC-enabled wristbands that provide contactless access to partner venues and events. Tap to enter, pay, and earn rewards automatically. Available for Silver tier and above.',
  'LitBands',
  '{"litbands", "nfc", "access", "venues"}'
),
(
  'What safety features does LitLinkX provide?',
  'We prioritize user safety with features like venue safety ratings, real-time crowd monitoring, emergency contacts integration, and verified venue partnerships. All venues undergo background checks.',
  'Safety',
  '{"safety", "security", "venues"}'
),
(
  'How do I become a partner venue?',
  'Submit an application through our venue inquiry form. We review based on location, capacity, safety standards, and alignment with our community values. Approved venues gain access to our customer base and analytics.',
  'Venues',
  '{"venues", "partnership", "business"}'
),
(
  'What information do you collect and how is it protected?',
  'We collect basic profile information, location data (when permitted), and usage analytics to improve your experience. All data is encrypted and we never sell personal information to third parties. See our Privacy Policy for details.',
  'Privacy',
  '{"privacy", "data", "security"}'
);

-- Function to increment helpful count
CREATE OR REPLACE FUNCTION increment_helpful_count(faq_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE public.faqs 
  SET helpful_count = helpful_count + 1 
  WHERE id = faq_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;