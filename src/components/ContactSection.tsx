import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { AppError } from '../utils/errorHandling';
import { enhancedInsertContactSubmission } from '../utils/enhancedSupabase';
import { validateEmail, validateRequired, validateMaxLength, sanitizeInput, rateLimiter } from '../utils/validation';
import { SiteField, SiteFormStatus } from './SiteForm';

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitError, setSubmitError] = useState<AppError | null>(null);
  const [submitMessage, setSubmitMessage] = useState('');

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!validateRequired(formData.name)) {
      newErrors.name = 'Name is required';
    }

    if (!validateRequired(formData.email)) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!validateRequired(formData.subject)) {
      newErrors.subject = 'Subject is required';
    }

    if (!validateRequired(formData.message)) {
      newErrors.message = 'Message is required';
    } else if (!validateMaxLength(formData.message, 1000)) {
      newErrors.message = 'Message must be less than 1000 characters';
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
        name: sanitizeInput(formData.name),
        email: sanitizeInput(formData.email),
        subject: sanitizeInput(formData.subject),
        message: sanitizeInput(formData.message)
      };

      await enhancedInsertContactSubmission(sanitizedData);

      setSubmitStatus('success');
      setSubmitMessage('Your message was received.');
      setFormData({ name: '', email: '', subject: '', message: '' });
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
    setFormData(prev => ({ ...prev, [name]: value }));

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <section className="llx-section llx-section-glow" id="contact-section" aria-labelledby="contact-section-heading">
      <div className="launch-width llx-split llx-form-split">
        <div className="llx-panel-intro">
          <div className="llx-section-heading" data-reveal>
            <p className="llx-eyebrow">Contact</p>
            <h2 id="contact-section-heading">Let’s link.</h2>
            <p>Questions about LitLinkX, events, or working together? Send us a note.</p>
            <a className="llx-text-link" href="mailto:admin@litlinkxhub.com">admin@litlinkxhub.com</a>
          </div>
          <figure className="llx-photo llx-photo-compact" data-reveal>
            <img src="/launch/contact.webp" width="760" height="475" alt="Violet light from a music venue spilling onto a New York City street at night" loading="lazy" decoding="async" />
          </figure>
        </div>
        <form id="contact-form" className="llx-card llx-form" onSubmit={handleSubmit} data-reveal>
          <h3>Send a message</h3>
          <div className="llx-form-grid">
            <SiteField id="contact-name" name="name" label="Name"
              value={formData.name} onChange={handleChange} error={errors.name} required autoComplete="name" />
            <SiteField id="contact-email" name="email" label="Email"
              value={formData.email} onChange={handleChange} error={errors.email} required type="email" autoComplete="email" />
            <SiteField id="contact-subject" name="subject" label="Subject"
              value={formData.subject} onChange={handleChange} error={errors.subject} required fullWidth />
            <SiteField id="contact-message" name="message" label="Message"
              value={formData.message} onChange={handleChange} error={errors.message} required multiline fullWidth maxLength={1000} />
          </div>
          <button className="launch-button launch-button-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sending…' : 'Send message'}
          </button>
          <SiteFormStatus status={submitStatus} message={submitError?.userMessage ?? submitMessage} />
        </form>
      </div>
    </section>
  );
}
