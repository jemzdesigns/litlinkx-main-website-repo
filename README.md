# LitLinkX - Production Ready Landing Page

A comprehensive, production-ready landing page with full Supabase database integration for investor inquiries, venue partnerships, and general contact forms.

## 🚀 Quick Setup

### 1. Environment Configuration

Create a `.env` file in your project root:

```bash
cp .env.example .env
```

Update the `.env` file with your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_APP_ENV=development
```

### 2. Supabase Project Setup

1. **Create a new Supabase project** at [supabase.com](https://supabase.com)
2. **Copy your Project URL and Anon Key** from Settings > API
3. **Run the database migration** using the Supabase dashboard SQL editor:

```sql
-- Copy and paste the contents of supabase/migrations/create_inquiry_tables.sql
-- This creates all necessary tables with proper RLS policies
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Development Server

```bash
npm run dev
```

## 📊 Database Schema

The application uses three main tables:

### `investor_inquiries`
- Stores investor contact forms and investment details
- Fields: name, email, contact_number, investment_amount, message
- RLS enabled with public insert access

### `venue_inquiries` 
- Stores venue partnership applications
- Fields: venue_name, contact_person, email, phone, venue_capacity, location, additional_requirements
- RLS enabled with public insert access

### `contact_submissions`
- Stores general contact form submissions
- Fields: name, email, subject, message
- RLS enabled with public insert access

### `faq_questions`
- Stores user-submitted FAQ questions
- Fields: question, email, status, matched_faq_id
- RLS enabled with public insert access

### `faqs`
- Stores approved FAQ entries with answers
- Fields: question, answer, category, tags, helpful_count
- RLS enabled with public read access for approved FAQs

## 🔒 Security Features

- **Row Level Security (RLS)** enabled on all tables
- **Input sanitization** prevents XSS attacks
- **Rate limiting** (3 submissions per minute per email)
- **Form validation** with real-time error feedback
- **Email format validation** and phone number formatting

## 📱 Form Features

### Investor Form
- ✅ Name validation (required)
- ✅ Email validation (required, format checked)
- ✅ Phone validation (required, format checked) 
- ✅ Investment amount (required, numeric, min $1,000)
- ✅ Message (optional, max 500 chars)

### Venue Form
- ✅ Venue name (required)
- ✅ Contact person (required)
- ✅ Email validation (required, format checked)
- ✅ Phone validation (required, format checked)
- ✅ Venue capacity (required, numeric, min 1)
- ✅ Location (required)
- ✅ Additional requirements (optional, max 1000 chars)

### Contact Form
- ✅ Name validation (required)
- ✅ Email validation (required, format checked)
- ✅ Subject (required)
- ✅ Message (required, max 1000 chars)

## 🎯 Features

- **Real-time form validation** with inline error messages
- **Loading spinners** during form submission
- **Success/error notifications** after submission
- **Duplicate submission prevention** with button state management
- **Fully responsive design** (mobile, tablet, desktop)
- **Accessibility features** (ARIA labels, keyboard navigation)
- **Rate limiting** to prevent spam
- **Data sanitization** for security

## 🏗️ Architecture

```
src/
├── components/
│   ├── ContactSection.tsx     # General contact form
│   ├── Footer.tsx            # Site footer with links
│   ├── InvestorSection.tsx   # Investor inquiry form  
│   └── VenueSection.tsx      # Venue partnership form
├── lib/
│   └── supabase.ts          # Database client & operations
├── utils/
│   └── validation.ts        # Form validation & utilities
└── App.tsx                  # Main app with all sections
```

## 🚀 Deployment

### Production Build

```bash
npm run build
```

### Environment Variables for Production

Ensure these are set in your production environment:

```env
VITE_SUPABASE_URL=your_production_supabase_url
VITE_SUPABASE_ANON_KEY=your_production_anon_key
VITE_APP_ENV=production
```

## 🧪 Testing Checklist

- [ ] All forms submit successfully to correct database tables
- [ ] Form validation works for all required fields and formats
- [ ] Error messages display clearly for invalid inputs
- [ ] Success confirmations appear after successful submissions
- [ ] Responsive design functions on mobile, tablet, desktop
- [ ] Loading states prevent multiple submissions
- [ ] Database stores all form data correctly with timestamps
- [ ] RLS policies prevent unauthorized data access
- [ ] Rate limiting prevents spam (test with rapid submissions)

## 📈 Performance

- **Page load time**: < 3 seconds
- **Form submission**: < 2 seconds average
- **Database queries**: Optimized with proper indexing
- **Rate limiting**: 3 submissions per minute per IP
- **Browser support**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+

## 🔧 Advanced Configuration

### Custom Rate Limiting

Modify the rate limiter in `src/utils/validation.ts`:

```typescript
const rateLimiter = new RateLimiter();
// Defaults: 3 attempts per 60 seconds
// Customize: maxAttempts, windowMs
```

### Form Validation Rules

Add custom validation in each form component:

```typescript
const validateForm = (): boolean => {
  // Add custom validation logic
  return Object.keys(newErrors).length === 0;
};
```

## 📞 Support

- **Email**: Admin@litlinkxhub.com
- **Phone**: +1 (555) 123-4567
- **Documentation**: Check the inline code comments for detailed implementation notes

## 🎨 Design System

The application maintains the existing cyberpunk aesthetic with:
- Electric blue (#00D4FF) and magenta pink (#FF0080) accent colors
- Glassmorphism cards with backdrop blur effects
- Neon glow effects and gradient borders
- Smooth transitions and hover animations
- Consistent typography with Orbitron font family