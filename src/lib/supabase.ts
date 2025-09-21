import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database Types
export interface InvestorInquiry {
  id?: string;
  name: string;
  email: string;
  contact_number: string;
  investment_amount: number;
  message?: string;
  submitted_at?: string;
  status?: 'new' | 'contacted' | 'closed';
}

export interface VenueInquiry {
  id?: string;
  venue_name: string;
  contact_person: string;
  email: string;
  phone: string;
  venue_capacity: number;
  location: string;
  additional_requirements?: string;
  submitted_at?: string;
  status?: 'new' | 'reviewed' | 'approved' | 'rejected';
}

export interface ContactSubmission {
  id?: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  submitted_at?: string;
  status?: 'new' | 'responded' | 'closed';
}

export interface FAQ {
  id?: string;
  question: string;
  answer: string;
  category?: string;
  tags?: string[];
  helpful_count?: number;
  status?: 'approved' | 'archived';
  created_at?: string;
  updated_at?: string;
}

export interface FAQQuestion {
  id?: string;
  question: string;
  status?: 'pending' | 'answered' | 'rejected';
  matched_faq_id?: string;
  created_at?: string;
}

export interface EarlyAccessSubscriber {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  city: string;
  preferred_tier: 'free' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  referral_source?: string;
  comments?: string;
  created_at?: string;
  status?: 'pending' | 'contacted' | 'converted';
}

export interface AmbassadorApplication {
  id?: string;
  email: string;
  instagram_handle?: string;
  tiktok_handle?: string;
  twitter_handle?: string;
  facebook_profile?: string;
  linkedin_profile?: string;
  youtube_channel?: string;
  snapchat_handle?: string;
  is_dj?: boolean;
  is_bartender?: boolean;
  is_other?: boolean;
  other_role?: string;
  created_at?: string;
  status?: 'pending' | 'contacted' | 'approved' | 'rejected';
}

export interface LitBandPreOrder {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  shipping_address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  litband_model: 'pro' | 'elite' | 'signature';
  color_preference?: string;
  engraving_text?: string;
  quantity: number;
  early_bird_discount?: boolean;
  referral_source?: string;
  special_requests?: string;
  submitted_at?: string;
  status?: 'pre_order' | 'production_queue' | 'shipped' | 'delivered' | 'cancelled';
}

// Database Operations
export const insertInvestorInquiry = async (data: InvestorInquiry) => {
  const { data: result, error } = await supabase
    .from('investor_inquiries')
    .insert([data])
    .select();
  
  if (error) throw error;
  return result;
};

export const insertVenueInquiry = async (data: VenueInquiry) => {
  const { data: result, error } = await supabase
    .from('venue_inquiries')
    .insert([data])
    .select();
  
  if (error) throw error;
  return result;
};

export const insertContactSubmission = async (data: ContactSubmission) => {
  const { data: result, error } = await supabase
    .from('contact_submissions')
    .insert([data])
    .select();
  
  if (error) throw error;
  return result;
};

// Early Access Subscription Operations
export const insertEarlyAccessSubscriber = async (data: EarlyAccessSubscriber) => {
  const { data: result, error } = await supabase
    .from('early_access_subscribers')
    .insert([data])
    .select();
  
  if (error) throw error;
  return result;
};

// Ambassador Application Operations
export const insertAmbassadorApplication = async (data: AmbassadorApplication) => {
  const { data: result, error } = await supabase
    .from('ambassador_applications')
    .insert([data])
    .select();
  
  if (error) throw error;
  return result;
};

// LitBand Pre-Order Operations
export const insertLitBandPreOrder = async (data: LitBandPreOrder) => {
  const { data: result, error } = await supabase
    .from('litband_preorders')
    .insert([data])
    .select();
  
  if (error) throw error;
  return result;
};