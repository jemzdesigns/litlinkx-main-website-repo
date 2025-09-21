import React, { useEffect, useState, useRef } from 'react';
import { Radio, CreditCard, Zap, Smartphone, Users, Palette, Mail, User, MapPin, Package, Star, Shield } from 'lucide-react';
import OptimizedImage from './OptimizedImage';
import { insertLitBandPreOrder, type LitBandPreOrder } from '../lib/supabase';
import { ErrorMessage, SuccessMessage } from './ErrorMessage';
import { AppError } from '../utils/errorHandling';
import { enhancedInsertLitBandPreOrder } from '../utils/enhancedSupabase';
import { validateEmail, validateRequired, validatePhone, sanitizeInput, formatPhone, rateLimiter } from '../utils/validation';

const NFCSection = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isGlowing, setIsGlowing] = useState(false);
  const [tapSound, setTapSound] = useState(false);
  const [litBandLoaded, setLitBandLoaded] = useState(false);
  const [showPreOrderForm, setShowPreOrderForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    shipping_address: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'United States',
    litband_model: 'pro' as const,
    color_preference: '',
    engraving_text: '',
    quantity: 1,
    referral_source: '',
    special_requests: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitError, setSubmitError] = useState<AppError | null>(null);
  const [submitMessage, setSubmitMessage] = useState('');
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          setTimeout(() => setIsGlowing(true), 500);
        }
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleLitBandClick = () => {
    setTapSound(true);
    setTimeout(() => setTapSound(false), 300);
  };

  const litBandModels = [
    {
      id: 'pro' as const,
      name: 'LitBand Pro',
     price: '$50',
      description: 'Essential NFC features with 7-day battery',
      features: ['NFC Tap-to-Enter', 'Cashless Payments', 'Basic LED Colors', 'Water Resistant']
    },
    {
      id: 'elite' as const,
      name: 'LitBand Elite',
     price: '$125',
      description: 'Advanced features with premium materials',
      features: ['All Pro Features', 'Proximity Pulse', 'Custom LED Patterns', 'Premium Materials', '14-day Battery']
    },
    {
      id: 'signature' as const,
      name: 'LitBand Signature',
     price: '$375-$1000',
      description: 'Limited edition with exclusive perks',
      features: ['All Elite Features', 'Custom Engraving', 'VIP Event Access', 'Collector Edition', 'Lifetime Updates']
    }
  ];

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
    
    if (!validateRequired(formData.shipping_address)) {
      newErrors.shipping_address = 'Shipping address is required';
    }
    
    if (!validateRequired(formData.city)) {
      newErrors.city = 'City is required';
    }
    
    if (!validateRequired(formData.state)) {
      newErrors.state = 'State/Province is required';
    }
    
    if (!validateRequired(formData.postal_code)) {
      newErrors.postal_code = 'Postal code is required';
    }
    
    if (formData.phone && !validatePhone(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    
    if (formData.engraving_text && formData.engraving_text.length > 50) {
      newErrors.engraving_text = 'Engraving text must be 50 characters or less';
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
      const sanitizedData: LitBandPreOrder = {
        name: sanitizeInput(formData.name),
        email: sanitizeInput(formData.email),
        phone: formData.phone ? formatPhone(sanitizeInput(formData.phone)) : undefined,
        shipping_address: sanitizeInput(formData.shipping_address),
        city: sanitizeInput(formData.city),
        state: sanitizeInput(formData.state),
        postal_code: sanitizeInput(formData.postal_code),
        country: sanitizeInput(formData.country),
        litband_model: formData.litband_model,
        color_preference: formData.color_preference ? sanitizeInput(formData.color_preference) : undefined,
        engraving_text: formData.engraving_text ? sanitizeInput(formData.engraving_text) : undefined,
        quantity: formData.quantity,
        early_bird_discount: true, // Early bird pricing
        referral_source: formData.referral_source ? sanitizeInput(formData.referral_source) : undefined,
        special_requests: formData.special_requests ? sanitizeInput(formData.special_requests) : undefined
      };
      
      await insertLitBandPreOrder(sanitizedData);
      
      setSubmitStatus('success');
      const selectedModel = litBandModels.find(model => model.id === formData.litband_model);
      setSubmitMessage(`🎉 Your ${selectedModel?.name} pre-order is confirmed! You're locked in for early bird pricing. We'll contact you when production begins.`);
      
      // Reset form
      setFormData({
        name: '', email: '', phone: '', shipping_address: '', city: '', state: '', 
        postal_code: '', country: 'United States', litband_model: 'pro', color_preference: '',
        engraving_text: '', quantity: 1, referral_source: '', special_requests: ''
      });
      setErrors({});
      
    } catch (error: any) {
      setSubmitStatus('error');
      setSubmitError(error as AppError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const finalValue = type === 'number' ? parseInt(value) || 1 : value;
    
    setFormData(prev => ({ ...prev, [name]: finalValue }));
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <section
      ref={sectionRef} 
      id="nfc-section"
      className="section-base section-shadow section-fade-in section-fade-out dark-tint-overlay bg-deep-space relative overflow-hidden flowing-lines section-separator"
      style={{
        backgroundImage: 'url("ChatGPT Image Aug 2, 2025, 10_39_00 PM.png")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-blue-900/30 via-transparent to-purple-900/30"></div>
      
      <div className="relative z-10 section-container">
        <div className={`text-center section-spacing-xl transform transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <h2 id="nfc-section-heading" className="section-title" style={{ 
            background: 'linear-gradient(135deg, #00D4FF, #8B5CF6)', 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent',
            textShadow: '0 0 30px rgba(0, 212, 255, 0.5)'
          }}>
            💫 NFC LitBands
          </h2>
          <p className="section-subtitle">
            Create stylish wearable tech that connects the digital and real-world nightlife experience—hands-free and hype-driven.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
          <div className={`transform transition-all duration-1000 delay-300 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-20 opacity-0'}`}>
            {/* Square LitBand Module */}
            <div className="litband-module">
              <div 
                className="litband-image-container"
                onClick={handleLitBandClick}
                style={{
                  width: '360px',
                  height: '360px',
                  background: 'linear-gradient(145deg, #0a0a0a, #1a1a1a)',
                  borderRadius: '16px',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  // Multi-layered sophisticated shadow system
                  boxShadow: `
                    /* Primary outer glow */
                    0 0 80px rgba(138, 43, 226, 0.6),
                    0 0 40px rgba(138, 43, 226, 0.4),
                    /* Secondary depth shadows */
                    0 20px 60px rgba(0, 0, 0, 0.8),
                    0 10px 30px rgba(0, 0, 0, 0.6),
                    /* Subtle inner shadows for depth */
                    inset 0 0 20px rgba(255, 255, 255, 0.08),
                    inset 0 2px 4px rgba(255, 255, 255, 0.12),
                    /* Colored accent shadows */
                    0 0 120px rgba(138, 43, 226, 0.2),
                    0 5px 15px rgba(138, 43, 226, 0.3)
                  `,
                  border: '2px solid rgba(138, 43, 226, 0.4)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  willChange: tapSound ? 'transform' : 'auto'
                }}
              >
                <OptimizedImage
                  src="/images/LITLINKX-Glow-on-Black-Wrist.png" 
                  alt="LitBand Pro - NFC Wearable Device" 
                  className="will-change-transform"
                  style={{
                    // Responsive image fitting with proper containment
                    width: '80%',
                    height: '50%',
                    objectFit: 'contain', // Preserves aspect ratio, fits entirely within container
                    objectPosition: 'center',
                    // Enhanced image shadows with multiple layers
                    filter: (isGlowing && litBandLoaded) ? 
                      `drop-shadow(0 0 25px rgba(138, 43, 226, 0.8)) 
                       drop-shadow(0 0 50px rgba(138, 43, 226, 0.4)) 
                       drop-shadow(0 5px 15px rgba(0, 0, 0, 0.6))` : 
                      `drop-shadow(0 0 15px rgba(138, 43, 226, 0.3)) 
                       drop-shadow(0 4px 8px rgba(0, 0, 0, 0.4))`,
                    transition: 'filter 0.3s ease, transform 0.2s ease',
                    transform: tapSound ? 'scale(1.05)' : 'scale(1)'
                  }}
                  onLoad={() => setLitBandLoaded(true)}
                  priority={true}
                />
                
                {/* Subtle Purple Frame Animation */}
                {isGlowing && (
                  <div 
                    className="absolute inset-0 rounded-2xl border-2 border-purple-500"
                    style={{ 
                      animation: 'purpleGlow 2.5s ease-in-out infinite',
                      opacity: '0.7',
                      // Sophisticated multi-layer glow effect
                      boxShadow: `
                        /* Inner rim glow */
                        inset 0 0 20px rgba(138, 43, 226, 0.6),
                        inset 0 0 10px rgba(138, 43, 226, 0.8),
                        /* Outer glow layers */
                        0 0 30px rgba(138, 43, 226, 0.8),
                        0 0 60px rgba(138, 43, 226, 0.4),
                        0 0 90px rgba(138, 43, 226, 0.2),
                        /* Accent highlights */
                        0 0 5px rgba(255, 255, 255, 0.3)
                      `,
                      background: 'linear-gradient(45deg, transparent, rgba(138, 43, 226, 0.1), transparent)'
                    }}
                  />
                )}
              </div>
              
              {/* Product Info */}
              <div className="text-center mt-6">
                <h3 className="text-2xl font-bold text-white mb-2">LitBand Pro</h3>
                <p className="text-cyber-gray text-sm">Ultimate nightlife wearable</p>
                {tapSound && (
                  <div className="text-green-400 font-semibold animate-bounce mt-2">
                    ✨ LitBand Activated!
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className={`transform transition-all duration-1000 delay-500 ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-20 opacity-0'}`}>
            {/* Standardized Feature List */}
            <div className="feature-list space-y-4">
              {[
                {
                  icon: Zap,
                  title: "Tap-to-Enter",
                  description: "One tap = venue access, no phone needed",
                  color: "blue"
                },
                {
                  icon: CreditCard,
                  title: "Cashless Payments",
                  description: "Load funds and buy drinks or food",
                  color: "purple"
                },
                {
                  icon: Users,
                  title: "Proximity Pulse",
                  description: "Band pulses when close to linked friends",
                  color: "pink"
                },
                {
                  icon: Smartphone,
                  title: "Auto Check-In & Points Sync",
                  description: "Instant check-in and points synced automatically",
                  color: "green"
                },
                {
                  icon: Palette,
                  title: "Custom LED Colors",
                  description: "Visual status for ambassadors or VIP tiers",
                  color: "yellow"
                }
              ].map((feature, index) => (
                <div 
                  key={index}
                  className="feature-box bg-slate-800/60 rounded-xl p-4 border border-slate-700/50 hover:border-slate-600 transition-all duration-300"
                  style={{ 
                    height: '80px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px'
                  }}
                >
                  <div 
                    className={`feature-icon p-2 rounded-lg flex-shrink-0`}
                    style={{
                      width: '48px',
                      height: '48px',
                      background: `rgba(${
                        feature.color === 'blue' ? '59, 130, 246' :
                        feature.color === 'purple' ? '139, 92, 246' :
                        feature.color === 'pink' ? '236, 72, 153' :
                        feature.color === 'green' ? '34, 197, 94' :
                        '234, 179, 8'
                      }, 0.2)`,
                      border: `1px solid rgba(${
                        feature.color === 'blue' ? '59, 130, 246' :
                        feature.color === 'purple' ? '139, 92, 246' :
                        feature.color === 'pink' ? '236, 72, 153' :
                        feature.color === 'green' ? '34, 197, 94' :
                        '234, 179, 8'
                      }, 0.3)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <feature.icon 
                      className={`w-6 h-6 ${
                        feature.color === 'blue' ? 'text-blue-400' :
                        feature.color === 'purple' ? 'text-purple-400' :
                        feature.color === 'pink' ? 'text-pink-400' :
                        feature.color === 'green' ? 'text-green-400' :
                        'text-yellow-400'
                      }`}
                    />
                  </div>
                  <div className="feature-content flex-1">
                    <h4 className="text-white font-semibold text-base mb-1">{feature.title}</h4>
                    <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pre-order CTA */}
        <div className={`transform transition-all duration-1000 delay-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          {!showPreOrderForm ? (
            /* Pre-order CTA Button */
            <div className="text-center">
              <div className="max-w-lg mx-auto">
                <button 
                  onClick={() => setShowPreOrderForm(true)}
                  className="w-full py-4 cyberpunk-btn text-white font-bold text-lg rounded-full hover:scale-105 transition-all duration-300"
                >
                  Reserve Your LitBand
                </button>
                <p className="text-cyber-gray text-sm mt-4">
                  Early bird pricing available • Expected delivery Q1 2026
                </p>
                
                {/* No Payment Disclaimer */}
                <div className="mt-6 p-4 bg-slate-800/60 rounded-lg border border-blue-500/30">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Shield className="w-5 h-5 text-blue-400" />
                    <h4 className="text-blue-400 font-semibold">No Payment Required Today</h4>
                  </div>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    <strong>Reserve your spot with no payment.</strong> We'll only collect payment when LitBands are in full production and ready to ship. 
                    Cancel anytime before production with no obligation.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* Pre-order Form */
            <div className="max-w-2xl mx-auto">
              <div className="cyberpunk-card rounded-3xl p-8 border border-purple-500/30 hover:border-purple-500/50 transition-all duration-300">
                <div className="text-center mb-8">
                  <h3 className="text-3xl font-bold text-white mb-4">Reserve Your LitBand</h3>
                  <p className="text-lg text-cyber-light">Secure your early bird pricing • No payment required today</p>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Model Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-4">Choose Your LitBand Model *</label>
                    <div className="grid gap-4">
                      {litBandModels.map((model) => (
                        <div
                          key={model.id}
                          className={`p-4 rounded-xl border cursor-pointer transition-all duration-300 ${
                            formData.litband_model === model.id
                              ? 'border-purple-500/60 bg-purple-500/10 scale-105'
                              : 'border-gray-600 hover:border-gray-500'
                          }`}
                          onClick={() => setFormData(prev => ({ ...prev, litband_model: model.id }))}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-bold text-white">{model.name}</h4>
                              <p className="text-sm text-gray-400 mb-2">{model.description}</p>
                              <div className="flex flex-wrap gap-1">
                                {model.features.map((feature) => (
                                  <span key={feature} className="px-2 py-1 bg-slate-700 text-xs text-gray-300 rounded">
                                    {feature}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-xl font-bold text-purple-400">{model.price}</div>
                              <div className="text-xs text-gray-400">Early Bird</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Personal Information */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="litband-name" className="block text-sm font-medium text-gray-300 mb-2">Full Name *</label>
                      <input
                        type="text"
                        id="litband-name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                          errors.name ? 'border-red-500 focus:ring-red-500' : 'border-gray-600 focus:ring-purple-500'
                        }`}
                        placeholder="e.g., Alex Chen"
                        required
                      />
                      {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name}</p>}
                    </div>
                    
                    <div>
                      <label htmlFor="litband-email" className="block text-sm font-medium text-gray-300 mb-2">Email Address *</label>
                      <input
                        type="email"
                        id="litband-email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                          errors.email ? 'border-red-500 focus:ring-red-500' : 'border-gray-600 focus:ring-purple-500'
                        }`}
                        placeholder="alex@example.com"
                        required
                      />
                      {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="litband-phone" className="block text-sm font-medium text-gray-300 mb-2">Phone Number (optional)</label>
                    <input
                      type="tel"
                      id="litband-phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                        errors.phone ? 'border-red-500 focus:ring-red-500' : 'border-gray-600 focus:ring-purple-500'
                      }`}
                      placeholder="(555) 123-4567"
                    />
                    {errors.phone && <p className="mt-1 text-sm text-red-400">{errors.phone}</p>}
                  </div>

                  {/* Shipping Address */}
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-4">Shipping Address</h4>
                    
                    <div className="space-y-4">
                      <div>
                        <label htmlFor="shipping-address" className="block text-sm font-medium text-gray-300 mb-2">Street Address *</label>
                        <input
                          type="text"
                          id="shipping-address"
                          name="shipping_address"
                          value={formData.shipping_address}
                          onChange={handleChange}
                          className={`w-full px-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                            errors.shipping_address ? 'border-red-500 focus:ring-red-500' : 'border-gray-600 focus:ring-purple-500'
                          }`}
                          placeholder="123 Main Street, Apt 4B"
                          required
                        />
                        {errors.shipping_address && <p className="mt-1 text-sm text-red-400">{errors.shipping_address}</p>}
                      </div>
                      
                      <div className="grid md:grid-cols-3 gap-4">
                        <div>
                          <label htmlFor="city" className="block text-sm font-medium text-gray-300 mb-2">City *</label>
                          <input
                            type="text"
                            id="city"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                              errors.city ? 'border-red-500 focus:ring-red-500' : 'border-gray-600 focus:ring-purple-500'
                            }`}
                            placeholder="New York"
                            required
                          />
                          {errors.city && <p className="mt-1 text-sm text-red-400">{errors.city}</p>}
                        </div>
                        
                        <div>
                          <label htmlFor="state" className="block text-sm font-medium text-gray-300 mb-2">State/Province *</label>
                          <input
                            type="text"
                            id="state"
                            name="state"
                            value={formData.state}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                              errors.state ? 'border-red-500 focus:ring-red-500' : 'border-gray-600 focus:ring-purple-500'
                            }`}
                            placeholder="NY"
                            required
                          />
                          {errors.state && <p className="mt-1 text-sm text-red-400">{errors.state}</p>}
                        </div>
                        
                        <div>
                          <label htmlFor="postal-code" className="block text-sm font-medium text-gray-300 mb-2">Postal Code *</label>
                          <input
                            type="text"
                            id="postal-code"
                            name="postal_code"
                            value={formData.postal_code}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                              errors.postal_code ? 'border-red-500 focus:ring-red-500' : 'border-gray-600 focus:ring-purple-500'
                            }`}
                            placeholder="10001"
                            required
                          />
                          {errors.postal_code && <p className="mt-1 text-sm text-red-400">{errors.postal_code}</p>}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Customization Options */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="color-preference" className="block text-sm font-medium text-gray-300 mb-2">Preferred Color (optional)</label>
                      <select
                        id="color-preference"
                        name="color_preference"
                        value={formData.color_preference}
                        onChange={handleChange}
                        className="w-full px-4 py-3 bg-slate-900 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="">No preference</option>
                        <option value="midnight-black">Midnight Black</option>
                        <option value="electric-blue">Electric Blue</option>
                        <option value="neon-pink">Neon Pink</option>
                        <option value="cyber-purple">Cyber Purple</option>
                        <option value="chrome-silver">Chrome Silver</option>
                      </select>
                    </div>
                    
                    <div>
                      <label htmlFor="quantity" className="block text-sm font-medium text-gray-300 mb-2">Quantity</label>
                      <select
                        id="quantity"
                        name="quantity"
                        value={formData.quantity}
                        onChange={handleChange}
                        className="w-full px-4 py-3 bg-slate-900 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        {[1,2,3,4,5].map(num => (
                          <option key={num} value={num}>{num} LitBand{num > 1 ? 's' : ''}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {(formData.litband_model === 'signature') && (
                    <div>
                      <label htmlFor="engraving-text" className="block text-sm font-medium text-gray-300 mb-2">
                        Custom Engraving (Signature Edition) <span className="text-xs text-gray-500">({formData.engraving_text.length}/50 characters)</span>
                      </label>
                      <input
                        type="text"
                        id="engraving-text"
                        name="engraving_text"
                        value={formData.engraving_text}
                        onChange={handleChange}
                        maxLength={50}
                        className={`w-full px-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                          errors.engraving_text ? 'border-red-500 focus:ring-red-500' : 'border-gray-600 focus:ring-purple-500'
                        }`}
                        placeholder="e.g., Alex Chen 2026"
                      />
                      {errors.engraving_text && <p className="mt-1 text-sm text-red-400">{errors.engraving_text}</p>}
                    </div>
                  )}

                  <div>
                    <label htmlFor="special-requests" className="block text-sm font-medium text-gray-300 mb-2">Special Requests (optional)</label>
                    <textarea
                      id="special-requests"
                      name="special_requests"
                      value={formData.special_requests}
                      onChange={handleChange}
                      rows={3}
                      className="w-full px-4 py-3 bg-slate-900 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                      placeholder="Any special requests or questions about your order..."
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => setShowPreOrderForm(false)}
                      className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-all duration-300"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-2 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-bold rounded-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Securing Your Reservation...
                        </div>
                      ) : (
                        'Reserve My LitBand'
                      )}
                    </button>
                  </div>

                  {/* Success/Error Messages */}
                  {submitStatus === 'success' && submitMessage && (
                    <SuccessMessage message={submitMessage} className="mt-6" />
                  )}

                  {submitStatus === 'error' && submitError && (
                    <ErrorMessage 
                      error={submitError}
                      onRetry={submitError.retryable ? () => handleSubmit({ preventDefault: () => {} } as any) : undefined}
                      className="mt-6"
                    />
                  )}

                  {/* Disclaimer */}
                  <div className="mt-6 p-4 bg-slate-800/60 rounded-lg border border-blue-500/30">
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="text-blue-400 font-semibold mb-2">Zero Risk Reservation</h4>
                        <p className="text-sm text-gray-300 leading-relaxed">
                          <strong>No payment required today.</strong> Your reservation secures early bird pricing with no obligation. 
                          We'll only collect payment when LitBands are in full production and ready to ship (estimated Q1 2026). 
                          You can cancel anytime before production begins with zero penalty.
                        </p>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default NFCSection;