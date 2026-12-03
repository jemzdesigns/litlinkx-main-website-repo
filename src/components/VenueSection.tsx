import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { AppError } from '../utils/errorHandling';
import { enhancedInsertVenueInquiry } from '../utils/enhancedSupabase';
import { validateEmail, validateRequired, validatePhone, validateNumber, sanitizeInput, formatPhone, rateLimiter } from '../utils/validation';
import { SiteField, SiteFormStatus } from './SiteForm';

export default function VenueSection() {
  const [formData, setFormData] = useState({
    venue_name: '',
    contact_person: '',
    email: '',
    phone: '',
    venue_capacity: '',
    location: '',
    additional_requirements: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitError, setSubmitError] = useState<AppError | null>(null);
  const [submitMessage, setSubmitMessage] = useState('');

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!validateRequired(formData.venue_name)) {
      newErrors.venue_name = 'Venue name is required';
    }

    if (!validateRequired(formData.contact_person)) {
      newErrors.contact_person = 'Contact person is required';
    }

    if (!validateRequired(formData.email)) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!validateRequired(formData.phone)) {
      newErrors.phone = 'Phone number is required';
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    if (!validateRequired(formData.venue_capacity)) {
      newErrors.venue_capacity = 'Venue capacity is required';
    } else if (!validateNumber(formData.venue_capacity)) {
      newErrors.venue_capacity = 'Please enter a valid capacity number';
    }

    if (!validateRequired(formData.location)) {
      newErrors.location = 'Location is required';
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
      setSubmitError(null);
      setSubmitMessage(`Please wait ${remainingTime} seconds before submitting again.`);
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');
    setSubmitError(null);

    try {
      const sanitizedData = {
        venue_name: sanitizeInput(formData.venue_name),
        contact_person: sanitizeInput(formData.contact_person),
        email: sanitizeInput(formData.email),
        phone: formatPhone(sanitizeInput(formData.phone)),
        venue_capacity: parseInt(formData.venue_capacity),
        location: sanitizeInput(formData.location),
        additional_requirements: formData.additional_requirements ? sanitizeInput(formData.additional_requirements) : undefined
      };

      await enhancedInsertVenueInquiry(sanitizedData);

      setSubmitStatus('success');
      setSubmitMessage('Your venue inquiry was received.');
      setFormData({
        venue_name: '',
        contact_person: '',
        email: '',
        phone: '',
        venue_capacity: '',
        location: '',
        additional_requirements: ''
      });
      setErrors({});

    } catch (error: unknown) {
      setSubmitStatus('error');
      setSubmitError(error as AppError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <section className="llx-section llx-section-glow" id="venue-section" aria-labelledby="venue-section-heading">
      <div className="launch-width llx-split">
        <div className="llx-section-heading" data-reveal>
          <p className="llx-eyebrow">For venues</p>
          <h2 id="venue-section-heading">Know what moves your room.</h2>
          <p>The NYC venue pilot brings event discovery, QR check-ins, and event-level insights into one flow.</p>
          <ul className="llx-benefits">
            <li>Get your events in front of NYC guests.</li>
            <li>Verify arrivals with event QR check-ins.</li>
            <li>Review attendance trends using aggregate data.</li>
          </ul>
          <a className="launch-button launch-button-outline" href="#venue-pilot-form">Apply for the venue pilot</a>
        </div>
        <figure className="llx-photo" data-reveal>
          <img src="/launch/venue.webp" width="900" height="560" alt="A NYC dance floor lit in violet, seen from the DJ booth" loading="lazy" decoding="async" />
        </figure>
        <form id="venue-pilot-form" className="llx-card llx-form" onSubmit={handleSubmit} data-reveal>
          <h3>Venue pilot inquiry</h3>
          <p className="llx-form-intro">Tell us where you host and what you’d like to test.</p>
          <div className="llx-form-grid">
            <SiteField id="venue-name" name="venue_name" label="Venue name"
              value={formData.venue_name} onChange={handleChange} error={errors.venue_name} required autoComplete="organization" />
            <SiteField id="contact-person" name="contact_person" label="Contact name"
              value={formData.contact_person} onChange={handleChange} error={errors.contact_person} required autoComplete="name" />
            <SiteField id="venue-email" name="email" label="Business email"
              value={formData.email} onChange={handleChange} error={errors.email} required type="email" autoComplete="email" />
            <SiteField id="phone" name="phone" label="Phone"
              value={formData.phone} onChange={handleChange} error={errors.phone} required type="tel" autoComplete="tel" />
            <SiteField id="venue-capacity" name="venue_capacity" label="Venue capacity"
              value={formData.venue_capacity} onChange={handleChange} error={errors.venue_capacity} required type="number" min={1} />
            <SiteField id="location" name="location" label="Neighborhood or address"
              value={formData.location} onChange={handleChange} error={errors.location} required />
            <SiteField id="additional-requirements" name="additional_requirements" label="What would you like to test? (optional)"
              value={formData.additional_requirements} onChange={handleChange} error={errors.additional_requirements} multiline fullWidth maxLength={1000} />
          </div>
          <button className="launch-button launch-button-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sending…' : 'Send venue inquiry'}
          </button>
          <SiteFormStatus status={submitStatus} message={submitError?.userMessage ?? submitMessage} />
        </form>
      </div>
    </section>
  );
}
