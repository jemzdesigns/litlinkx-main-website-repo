import { useState, type ChangeEvent, type FormEvent } from 'react';
import { insertAmbassadorApplication, type AmbassadorApplication } from '../lib/supabase';
import { validateEmail, validateRequired, sanitizeInput, rateLimiter } from '../utils/validation';
import { SiteField, SiteFormStatus } from './SiteForm';

const platforms = [
  { name: 'instagram_handle', label: 'Instagram' },
  { name: 'tiktok_handle', label: 'TikTok' },
  { name: 'twitter_handle', label: 'X' },
  { name: 'youtube_channel', label: 'YouTube' },
] as const;

const roles = [
  { name: 'is_dj', label: 'DJ / Music producer' },
  { name: 'is_bartender', label: 'Bartender / Mixologist' },
  { name: 'is_other', label: 'Other nightlife role' },
] as const;

export default function AmbassadorSection() {
  const [showApplication, setShowApplication] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    instagram_handle: '',
    tiktok_handle: '',
    twitter_handle: '',
    facebook_profile: '',
    linkedin_profile: '',
    youtube_channel: '',
    snapchat_handle: '',
    is_dj: false,
    is_bartender: false,
    is_other: false,
    other_role: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!validateRequired(formData.email)) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // At least one social media platform is required
    const hasSocialMedia = formData.instagram_handle || formData.tiktok_handle ||
                          formData.twitter_handle || formData.facebook_profile ||
                          formData.linkedin_profile || formData.youtube_channel ||
                          formData.snapchat_handle;

    if (!hasSocialMedia) {
      newErrors.social = 'Please provide at least one social media handle';
    }

    // At least one role must be selected
    const hasRole = formData.is_dj || formData.is_bartender || formData.is_other;
    if (!hasRole) {
      newErrors.role = 'Please select at least one role';
    }

    if (formData.is_other && !formData.other_role) {
      newErrors.other_role = 'Please specify your other role';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    // Rate limiting
    const userIdentifier = formData.email;
    if (!rateLimiter.canAttempt(userIdentifier)) {
      const remainingTime = rateLimiter.getRemainingTime(userIdentifier);
      setSubmitStatus('error');
      setSubmitMessage(`Please wait ${remainingTime} seconds before submitting again.`);
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const sanitizedData: AmbassadorApplication = {
        email: sanitizeInput(formData.email),
        instagram_handle: formData.instagram_handle ? sanitizeInput(formData.instagram_handle) : undefined,
        tiktok_handle: formData.tiktok_handle ? sanitizeInput(formData.tiktok_handle) : undefined,
        twitter_handle: formData.twitter_handle ? sanitizeInput(formData.twitter_handle) : undefined,
        facebook_profile: formData.facebook_profile ? sanitizeInput(formData.facebook_profile) : undefined,
        linkedin_profile: formData.linkedin_profile ? sanitizeInput(formData.linkedin_profile) : undefined,
        youtube_channel: formData.youtube_channel ? sanitizeInput(formData.youtube_channel) : undefined,
        snapchat_handle: formData.snapchat_handle ? sanitizeInput(formData.snapchat_handle) : undefined,
        is_dj: formData.is_dj,
        is_bartender: formData.is_bartender,
        is_other: formData.is_other,
        other_role: formData.is_other && formData.other_role ? sanitizeInput(formData.other_role) : undefined
      };

      await insertAmbassadorApplication(sanitizedData);

      setSubmitStatus('success');
      setSubmitMessage('Your ambassador application was received.');

      setFormData({
        email: '', instagram_handle: '', tiktok_handle: '', twitter_handle: '',
        facebook_profile: '', linkedin_profile: '', youtube_channel: '', snapchat_handle: '',
        is_dj: false, is_bartender: false, is_other: false, other_role: ''
      });
      setErrors({});

    } catch (error: unknown) {
      console.error('Ambassador application error:', error);
      setSubmitStatus('error');
      setSubmitMessage('Failed to submit application. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Clear errors when user starts typing/changing
    if (errors[name] || (name.includes('_') && errors.social) || (name.startsWith('is_') && errors.role)) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
        social: '',
        role: ''
      }));
    }
  };

  return (
    <section className="llx-section" id="ambassador-section" aria-labelledby="ambassador-section-heading">
      <div className="launch-width llx-split llx-ambassador-split">
        <figure className="llx-photo" data-reveal>
          <img src="/launch/ambassador-section.webp" width="880" height="550" alt="A nightlife creator with a camera talking with a DJ and venue host" loading="lazy" decoding="async" />
        </figure>
        <div className="llx-section-heading" data-reveal>
          <p className="llx-eyebrow">For ambassadors</p>
          <h2 id="ambassador-section-heading">Bring your crew. Shape the night.</h2>
          <p>DJs, creators, and the person who always knows where everybody’s going next: this is for you. Help shape how LitLinkX shows up in NYC.</p>
          <button className="launch-button launch-button-primary" type="button"
            aria-expanded={showApplication} aria-controls="ambassador-application"
            onClick={() => setShowApplication((open) => !open)}>
            {showApplication ? 'Close application' : 'Apply to Become an Ambassador'}
          </button>
        </div>
        <form className="llx-card llx-form" id="ambassador-application" hidden={!showApplication} onSubmit={handleSubmit}>
          <h3>Ambassador Application</h3>
          <div className="llx-form-grid">
            <SiteField id="ambassador-email" name="email" label="Email" value={formData.email}
              type="email" required fullWidth autoComplete="email" error={errors.email} onChange={handleChange} />
            <fieldset className="llx-field-wide">
              <legend>Social profiles</legend>
              <p className="llx-form-intro">Add at least one handle.</p>
              <div className="llx-form-grid">
                {platforms.map(({ name, label }) => (
                  <SiteField key={name} id={`ambassador-${name}`} name={name} label={label}
                    value={formData[name]} onChange={handleChange} placeholder="@username" />
                ))}
              </div>
              {errors.social && <p className="llx-field-error" role="alert">{errors.social}</p>}
            </fieldset>
            <fieldset className="llx-field-wide">
              <legend>Your role in nightlife</legend>
              <div className="llx-choice-grid">
                {roles.map(({ name, label }) => (
                  <label className="llx-choice" key={name}>
                    <input type="checkbox" name={name} checked={formData[name]} onChange={handleChange} />
                    {label}
                  </label>
                ))}
              </div>
              {errors.role && <p className="llx-field-error" role="alert">{errors.role}</p>}
            </fieldset>
            {formData.is_other && (
              <SiteField id="ambassador-other-role" name="other_role" label="Your nightlife role"
                required fullWidth value={formData.other_role} onChange={handleChange} error={errors.other_role} />
            )}
          </div>
          <button className="launch-button launch-button-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting…' : 'Submit application'}
          </button>
          <SiteFormStatus status={submitStatus} message={submitMessage} />
        </form>
      </div>
    </section>
  );
}
