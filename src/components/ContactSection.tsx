import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle, AlertCircle, User, MessageSquare } from 'lucide-react';
import SectionBackground from './SectionBackground';
import { insertContactSubmission } from '../lib/supabase';
import { ErrorMessage, SuccessMessage } from './ErrorMessage';
import { AppError } from '../utils/errorHandling';
import { enhancedInsertContactSubmission } from '../utils/enhancedSupabase';
import { validateEmail, validateRequired, validateMaxLength, sanitizeInput, rateLimiter } from '../utils/validation';

const ContactSection = () => {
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

  const handleSubmit = async (e: React.FormEvent) => {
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
      setSubmitMessage('Thank you for your message! We\'ll get back to you within 24 hours.');
      setFormData({ name: '', email: '', subject: '', message: '' });
      setErrors({});
      
    } catch (error: any) {
      setSubmitStatus('error');
      setSubmitError(error as AppError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <section id="contact-section" className="section-base section-shadow section-fade-in section-fade-out relative overflow-hidden flowing-lines min-h-screen section-separator">
      <SectionBackground 
        src="/images/llx-section-bg.png"
        overlay="bg-gradient-to-b from-black/30 via-black/20 to-black/40"
        fallbackColor="#0a052b"
      />
      
      <div className="relative z-10 section-container">
        <div className="text-center section-spacing-xl">
          <h2 className="section-title bg-gradient-to-r from-blue-400 to-cyan-500 bg-clip-text text-transparent">
            📞 Get In Touch
          </h2>
          <p className="section-subtitle">
            Have questions about LitLinkX? We'd love to hear from you. Send us a message and we'll respond within 24 hours.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Contact Information */}
            <div className="cyberpunk-card rounded-2xl p-8 border border-blue-500/20 hover:border-blue-500/40 transition-all duration-300">
              <h3 className="text-2xl font-bold text-white mb-6">Contact Information</h3>
              
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-500/20 rounded-full border border-blue-500/30">
                    <Mail className="text-blue-400 w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-white font-semibold">Email</h4>
                   <p className="text-cyber-gray">Admin@litlinkxhub.com</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-purple-500/20 rounded-full border border-purple-500/30">
                    <MapPin className="text-purple-400 w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-white font-semibold">Location</h4>
                    <p className="text-cyber-gray">New York City, NY</p>
                  </div>
                </div>
              </div>
            </div>


          {/* Contact Form */}
          <div className="cyberpunk-card rounded-3xl p-8 border border-blue-500/30 hover:border-blue-500/50 transition-all duration-300">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium text-gray-300 mb-2">
                  What Should We Call You? *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    id="contact-name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                      errors.name 
                        ? 'border-red-500 focus:ring-red-500' 
                        : 'border-gray-600 focus:ring-blue-500 focus:border-transparent'
                    }`}
                    placeholder="e.g., Sarah or Sarah Chen"
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                    <span>⚠️</span>
                    Please let us know what to call you
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium text-gray-300 mb-2">
                  Your Email Address *
                </label>
                <p className="text-xs text-gray-400 mb-2">📧 We'll respond to this address</p>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="email"
                    id="contact-email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                      errors.email 
                        ? 'border-red-500 focus:ring-red-500' 
                        : 'border-gray-600 focus:ring-blue-500 focus:border-transparent'
                    }`}
                    placeholder="sarah@example.com"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                    <span>⚠️</span>
                    Please enter a valid email address so we can respond
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-sm font-medium text-gray-300 mb-2">
                  What's This About? *
                </label>
                <p className="text-xs text-gray-400 mb-2">💡 Helps us route your message to the right team</p>
                <div className="relative">
                  <MessageSquare className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    id="contact-subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                      errors.subject 
                        ? 'border-red-500 focus:ring-red-500' 
                        : 'border-gray-600 focus:ring-blue-500 focus:border-transparent'
                    }`}
                    placeholder="e.g., Partnership inquiry, Press question, Bug report"
                  />
                </div>
                {errors.subject && (
                  <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                    <span>⚠️</span>
                    Please add a subject line
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-gray-300 mb-2">
                  Your Message * <span className="text-xs text-gray-500">({formData.message.length}/1000 characters)</span>
                </label>
                <p className="text-xs text-gray-400 mb-2">💬 The more details, the better we can help</p>
                <textarea
                  id="contact-message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={5}
                  className={`w-full px-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 resize-none ${
                    errors.message 
                      ? 'border-red-500 focus:ring-red-500' 
                      : 'border-gray-600 focus:ring-blue-500 focus:border-transparent'
                  }`}
                  placeholder="Hi! I'm reaching out because... [Tell us your story, question, or how we can help]"
                />
                {errors.message && (
                  <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                    <span>⚠️</span>
                    Please tell us how we can help you
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-gradient-to-r from-blue-500 to-cyan-600 text-white font-bold text-lg rounded-full hover:scale-105 hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Getting Your Message to Our Team...
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <Send className="w-5 h-5" />
                    Send My Message
                  </div>
                )}
              </button>

              {/* Success/Error Messages */}
              {submitStatus === 'success' && submitMessage && (
                <SuccessMessage 
                  message="🎉 Message sent! We typically respond within 24 hours. Check your email (including spam folder) for our reply."
                />
              )}

              {submitStatus === 'error' && submitError && (
                <ErrorMessage 
                  error={submitError}
                  onRetry={submitError.retryable ? () => handleSubmit({ preventDefault: () => {} } as any) : undefined}
                />
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;