import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { AppError } from '../utils/errorHandling';
import { enhancedInsertInvestorInquiry } from '../utils/enhancedSupabase';
import { validateEmail, validateRequired, validatePhone, validateNumber, sanitizeInput, formatPhone, rateLimiter } from '../utils/validation';
import { SiteField, SiteFormStatus } from './SiteForm';

export default function InvestorSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    contact_number: '',
    investment_amount: '',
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

    if (!validateRequired(formData.contact_number)) {
      newErrors.contact_number = 'Contact number is required';
    } else if (!validatePhone(formData.contact_number)) {
      newErrors.contact_number = 'Please enter a valid phone number';
    }

    if (!validateRequired(formData.investment_amount)) {
      newErrors.investment_amount = 'Investment amount is required';
    } else if (!validateNumber(formData.investment_amount)) {
      newErrors.investment_amount = 'Please enter a valid investment amount';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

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
        contact_number: formatPhone(sanitizeInput(formData.contact_number)),
        investment_amount: parseFloat(formData.investment_amount),
        message: formData.message ? sanitizeInput(formData.message) : undefined
      };

      await enhancedInsertInvestorInquiry(sanitizedData);

      setSubmitStatus('success');
      setSubmitMessage('Your investor inquiry was received.');
      setFormData({ name: '', email: '', contact_number: '', investment_amount: '', message: '' });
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

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <section className="llx-section" id="investor-section" aria-labelledby="investor-section-heading">
      <div className="launch-width llx-split llx-form-split">
        <div className="llx-panel-intro">
          <div className="llx-section-heading" data-reveal>
            <p className="llx-eyebrow">For investors</p>
            <h2 id="investor-section-heading">Let’s talk about the business behind the night.</h2>
            <p>Connect with the LitLinkX team to discuss the product, the NYC venue pilot, and the company’s plans.</p>
          </div>
          <figure className="llx-photo llx-photo-compact" data-reveal>
            <img src="/launch/investors.webp" width="760" height="475" alt="Two people overlooking a violet-lit NYC venue from its mezzanine" loading="lazy" decoding="async" />
          </figure>
        </div>
        <form id="investor-inquiry-form" className="llx-card llx-form" onSubmit={handleSubmit} data-reveal>
          <h3>Investor inquiry</h3>
          <div className="llx-form-grid">
            <SiteField id="investor-name" name="name" label="Full name"
              value={formData.name} onChange={handleChange} error={errors.name} required autoComplete="name" />
            <SiteField id="investor-email" name="email" label="Email"
              value={formData.email} onChange={handleChange} error={errors.email} required type="email" autoComplete="email" />
            <SiteField id="investor-contact" name="contact_number" label="Phone"
              value={formData.contact_number} onChange={handleChange} error={errors.contact_number} required type="tel" autoComplete="tel" />
            <SiteField id="investment-amount" name="investment_amount" label="Indicative investment amount (USD)"
              value={formData.investment_amount} onChange={handleChange} error={errors.investment_amount} required type="number" min={50000} step={10000} placeholder="250000" />
            <SiteField id="message" name="message" label="Message (optional)"
              value={formData.message} onChange={handleChange} error={errors.message} multiline fullWidth maxLength={500} />
          </div>
          <button className="launch-button launch-button-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sending…' : 'Send investor inquiry'}
          </button>
          <SiteFormStatus status={submitStatus} message={submitError?.userMessage ?? submitMessage} />
        </form>
      </div>
    </section>
  );
}
