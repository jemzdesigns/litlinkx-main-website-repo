import React, { useState } from 'react';
import { Star, Crown, Gem, Mail, User, MapPin, MessageSquare, ChevronDown, Sparkles, Check } from 'lucide-react';
import SectionBackground from './SectionBackground';
import { insertEarlyAccessSubscriber, type EarlyAccessSubscriber } from '../lib/supabase';
import { validateEmail, validateRequired, sanitizeInput, rateLimiter } from '../utils/validation';

const SubscriptionSection = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    preferred_tier: 'free',
    referral_source: '',
    comments: ''
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  const subscriptionTiers = [
    {
      id: 'free',
      name: 'Free - Link',
      price: '$0/mo',
      color: 'border-gray-500/30 text-gray-300',
      bgColor: 'bg-gray-500/10',
      iconColor: 'text-gray-400',
      icon: Star,
      features: [
        'Explore events + live heatmap',
        'Earn LitPoints on check-ins & challenges',
        'Basic recs, profile, safety alerts',
        'Limited RSVP access (cap per month)'
      ],
      microcopy: 'No payment today'
    },
    {
      id: 'bronze',
      name: 'Bronze - Vibe Starter',
      price: '$10/mo',
      color: 'border-orange-500/30 text-orange-300',
      bgColor: 'bg-orange-500/10',
      iconColor: 'text-orange-400',
      icon: Star,
      features: [
        '1.25× LitPoints multiplier',
        '1 line-skip credit / month (partner venues)',
        'Early-bird drops + members-only challenges',
        'Profile boost (light) + waitlist priority',
        'Reduced ticket fees (up to 10%)'
      ],
      microcopy: 'No payment today'
    },
    {
      id: 'silver',
      name: 'Silver - City Hopper',
      price: '$50/mo',
      color: 'border-gray-300/30 text-gray-300',
      bgColor: 'bg-gray-300/10',
      iconColor: 'text-gray-300',
      icon: Gem,
      features: [
        '1.5× LitPoints multiplier',
        '2 line-skip credits / month',
        'Monthly Perk Credit: $10 (drink/cover/merch at partners)',
        'AR filter pack + profile boost (medium)',
        '1 guest pass / month',
        'Ticket fee savings up to 15%'
      ],
      microcopy: 'No payment today'
    },
    {
      id: 'gold',
      name: 'Gold - Nightlife Pro',
      price: '$100-$500/mo',
      color: 'border-yellow-500/30 text-yellow-300',
      bgColor: 'bg-yellow-500/10',
      iconColor: 'text-yellow-400',
      icon: Crown,
      features: [
        '2× LitPoints multiplier',
        '4 line-skip credits / month + priority table waitlist',
        'Monthly Perk Credit: $30-$95',
        'LitBand included (one-time) + 10% off LitBand upgrades',
        'Concierge chat, exclusive event invites',
        '2 guest passes / month + boosted discovery'
      ],
      microcopy: 'Exclusive • No payment today • Subject to acceptance',
      exclusive: true
    },
    {
      id: 'platinum',
      name: 'Platinum - VIP+',
      price: '$600-$900/mo',
      color: 'border-purple-500/30 text-purple-300',
      bgColor: 'bg-purple-500/10',
      iconColor: 'text-purple-400',
      icon: Crown,
      features: [
        '3× LitPoints multiplier',
        '8 line-skip credits / month + VIP queue where available',
        'Monthly Perk Credit: $120-$300',
        'Token-gated VIP lounge access (partner venues)',
        '4 guest passes / month + priority reservations (where offered)',
        'Premium profile boost + creator challenge tools',
        'Limited-edition drops + quarterly merch'
      ],
      microcopy: 'Exclusive • No payment today • Subject to acceptance',
      exclusive: true
    },
    {
      id: 'diamond',
      name: 'Diamond - Founders Circle',
      price: '$1000-$5000/mo',
      color: 'border-electric-blue/30 text-electric-blue',
      bgColor: 'bg-electric-blue/10',
      iconColor: 'text-electric-blue',
      icon: Sparkles,
      features: [
        '5× LitPoints multiplier',
        'Guaranteed access on select partner nights (capacity permitting)',
        'Monthly Perk Credit: $300-$900+ bottle/table credits (select venues)',
        'White-glove nightlife concierge + custom itinerary',
        'Premium LitBand (engraved) + custom AR skin',
        'Unlimited line-skip + VIP lounge access + 6 guest passes / month',
        'Private events, brand collabs, early feature access'
      ],
      microcopy: 'Exclusive • No payment today • Subject to acceptance',
      exclusive: true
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
    
    if (!validateRequired(formData.city)) {
      newErrors.city = 'City is required';
    }
    
    if (!validateRequired(formData.preferred_tier)) {
      newErrors.preferred_tier = 'Please select a subscription tier';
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
    
    try {
      const sanitizedData: EarlyAccessSubscriber = {
        name: sanitizeInput(formData.name),
        email: sanitizeInput(formData.email),
        phone: formData.phone ? sanitizeInput(formData.phone) : undefined,
        city: sanitizeInput(formData.city),
        preferred_tier: formData.preferred_tier as EarlyAccessSubscriber['preferred_tier'],
        referral_source: formData.referral_source ? sanitizeInput(formData.referral_source) : undefined,
        comments: formData.comments ? sanitizeInput(formData.comments) : undefined
      };
      
      await insertEarlyAccessSubscriber(sanitizedData);
      
      setSubmitStatus('success');
      const selectedTier = subscriptionTiers.find(tier => tier.id === formData.preferred_tier);
      setSubmitMessage(
        selectedTier?.exclusive 
          ? `Thank you for your interest in ${selectedTier.name}! We'll review your application and contact you within 48 hours if approved.`
          : `Welcome to the LitLinkX early access list! We'll notify you when the ${selectedTier?.name || 'selected tier'} becomes available.`
      );
      
      setFormData({
        name: '', email: '', phone: '', city: '', preferred_tier: 'free',
        referral_source: '', comments: ''
      });
      setErrors({});
      
    } catch (error: any) {
      console.error('Subscription submission error:', error);
      if (error.message?.includes('duplicate key')) {
        setSubmitStatus('error');
        setSubmitMessage('This email is already registered for early access.');
      } else {
        setSubmitStatus('error');
        setSubmitMessage('Failed to submit application. Please try again later.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <section className="section-base section-shadow section-fade-in section-fade-out relative overflow-hidden min-h-screen section-separator" id="subscription">
      <SectionBackground src="/images/llx-section-bg.png" />
      
      <div className="relative z-10 section-container">
        {/* Header */}
        <div className="text-center section-spacing-xl">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Crown className="w-12 h-12 text-yellow-400 animate-pulse" />
            <Sparkles className="w-8 h-8 text-magenta-pink animate-twinkle" />
          </div>
          <h2 className="section-title bg-gradient-to-r from-yellow-400 to-purple-500 bg-clip-text text-transparent">
            Get Early Access to LitLinkX Premium
          </h2>
          <p className="section-subtitle">
            Be among the first to experience exclusive nightlife perks and benefits.
          </p>
          
          {/* LitPoints Rewards Program Overview Image */}
          <div className="max-w-4xl mx-auto mb-12">
            <div 
              className="relative overflow-hidden rounded-2xl"
              style={{
                background: 'linear-gradient(145deg, #0a0a0a, #1a1a1a)',
                border: '2px solid rgba(255, 215, 0, 0.3)',
                // Sophisticated multi-layer shadow system
                boxShadow: `
                  /* Primary golden glow - matches LitPoints theme */
                  0 0 60px rgba(255, 215, 0, 0.4),
                  0 0 30px rgba(255, 215, 0, 0.6),
                  /* Purple accent shadows for cyberpunk theme */
                  0 0 80px rgba(139, 92, 246, 0.3),
                  0 0 40px rgba(255, 0, 128, 0.2),
                  /* Depth and dimension shadows */
                  0 20px 60px rgba(0, 0, 0, 0.8),
                  0 10px 30px rgba(0, 0, 0, 0.6),
                  0 5px 15px rgba(0, 0, 0, 0.4),
                  /* Inner glow for sophisticated depth */
                  inset 0 0 20px rgba(255, 215, 0, 0.1),
                  inset 0 2px 4px rgba(255, 255, 255, 0.1),
                  /* Outer rim enhancement */
                  0 0 100px rgba(255, 215, 0, 0.2),
                  0 0 120px rgba(139, 92, 246, 0.15)
                `,
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                transformStyle: 'preserve-3d',
                willChange: 'transform, box-shadow'
              }}
            >
              {/* Animated border glow effect */}
              <div 
                className="absolute inset-0 rounded-2xl"
                style={{
                  background: 'linear-gradient(45deg, transparent, rgba(255, 215, 0, 0.1), transparent, rgba(139, 92, 246, 0.1), transparent)',
                  animation: 'borderGlow 4s ease-in-out infinite',
                  zIndex: 1,
                  pointerEvents: 'none'
                }}
              />
              
              {/* Image container with hover effects */}
              <div 
                className="relative z-10 group cursor-pointer overflow-hidden rounded-2xl"
                style={{
                  background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.4), rgba(10, 5, 43, 0.3))',
                  transition: 'transform 0.3s ease'
                }}
              >
                <img 
                  src="/images/LitPoints Rewards Program Overview copy.png"
                  alt="LitPoints Rewards Program Overview - Gamified rewards system showing points, tiers, and benefits"
                  className="w-full h-auto"
                  style={{
                    display: 'block',
                    maxWidth: '100%',
                    height: 'auto',
                    objectFit: 'contain',
                    objectPosition: 'center',
                    // Enhanced image shadow effects
                    filter: `
                      drop-shadow(0 0 20px rgba(255, 215, 0, 0.6))
                      drop-shadow(0 0 40px rgba(255, 215, 0, 0.3))
                      drop-shadow(0 10px 30px rgba(0, 0, 0, 0.4))
                      drop-shadow(0 0 60px rgba(139, 92, 246, 0.2))
                    `,
                    transition: 'all 0.3s ease',
                    transform: 'translateZ(0)', // Hardware acceleration
                    backfaceVisibility: 'hidden'
                  }}
                  loading="lazy"
                  decoding="async"
                />
                
                {/* Hover overlay with cyberpunk grid pattern */}
                <div 
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    background: `
                      linear-gradient(90deg, transparent 49%, rgba(255, 215, 0, 0.1) 50%, transparent 51%),
                      linear-gradient(180deg, transparent 49%, rgba(139, 92, 246, 0.1) 50%, transparent 51%)
                    `,
                    backgroundSize: '20px 20px',
                    pointerEvents: 'none'
                  }}
                />
              </div>
              
              {/* Corner accent elements */}
              <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-yellow-400 opacity-70 rounded-tr-lg" style={{ filter: 'drop-shadow(0 0 8px rgba(255, 215, 0, 0.6))' }} />
              <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-purple-400 opacity-70 rounded-bl-lg" style={{ filter: 'drop-shadow(0 0 8px rgba(139, 92, 246, 0.6))' }} />
              
              {/* Floating particles effect */}
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-1 h-1 rounded-full opacity-60"
                    style={{
                      left: `${15 + (i * 12)}%`,
                      top: `${20 + (i * 8)}%`,
                      backgroundColor: i % 2 === 0 ? '#FFD700' : '#8B5CF6',
                      boxShadow: `0 0 6px ${i % 2 === 0 ? '#FFD700' : '#8B5CF6'}`,
                      animation: `float ${3 + (i * 0.5)}s ease-in-out infinite`,
                      animationDelay: `${i * 0.5}s`
                    }}
                  />
                ))}
              </div>
            </div>
            
            {/* Caption with cyberpunk styling */}
            <div className="text-center mt-6">
              <p className="text-cyber-gray text-sm bg-slate-900/50 backdrop-blur-sm rounded-lg px-4 py-2 inline-block border border-yellow-400/20">
                <span className="text-yellow-400 font-semibold">💰 LitPoints System:</span> Earn, redeem, and unlock exclusive nightlife rewards
              </p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Subscription Tiers */}
          <div>
            <h3 className="text-2xl font-bold text-white mb-6">Choose Your Tier</h3>
            <div className="space-y-4">
              {subscriptionTiers.map((tier) => {
                const IconComponent = tier.icon;
                const isSelected = formData.preferred_tier === tier.id;
                
                return (
                  <div
                    key={tier.id}
                    className={`relative cyberpunk-card rounded-xl p-4 border cursor-pointer transition-all duration-300 ${
                      isSelected 
                        ? `${tier.color} ${tier.bgColor} scale-105` 
                        : 'border-slate-600 hover:border-slate-500'
                    }`}
                    onClick={() => setFormData(prev => ({ ...prev, preferred_tier: tier.id }))}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${tier.bgColor}`}>
                          <IconComponent className={`w-5 h-5 ${tier.iconColor}`} />
                        </div>
                        <div>
                          <h4 className={`font-bold ${isSelected ? tier.color.split(' ')[1] : 'text-white'}`}>
                            {tier.name}
                          </h4>
                          <p className="text-sm text-gray-400">{tier.price}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        {isSelected && <Check className="w-5 h-5 text-green-400" />}
                      </div>
                    </div>
                    
                    <div className="mt-3">
                      <p className="text-xs text-gray-400 mb-2">{tier.microcopy}</p>
                      <ul className="text-sm text-gray-300 space-y-1">
                        {tier.features.map((feature, index) => (
                          <li key={index} className="flex items-center gap-2">
                            <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {tier.exclusive && (
                      <div className="absolute top-2 right-2">
                        <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs font-semibold rounded border border-yellow-500/30">
                          Exclusive
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Registration Form */}
          <div className="cyberpunk-card rounded-3xl p-8 border border-purple-500/30 hover:border-purple-500/50 transition-all duration-300">
            <h3 className="text-2xl font-bold text-white mb-6">Early Access Registration</h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="sub-name" className="block text-sm font-medium text-gray-300 mb-2">
                  What Should We Call You? *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    id="sub-name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                      errors.name 
                        ? 'border-red-500 focus:ring-red-500' 
                        : 'border-gray-600 focus:ring-purple-500 focus:border-transparent'
                    }`}
                    placeholder="e.g., Alex Chen"
                    required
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
                <label htmlFor="sub-email" className="block text-sm font-medium text-gray-300 mb-2">
                  Your Email Address *
                </label>
                <p className="text-xs text-gray-400 mb-2">📧 We'll send updates and early access invites here</p>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="email"
                    id="sub-email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                      errors.email 
                        ? 'border-red-500 focus:ring-red-500' 
                        : 'border-gray-600 focus:ring-purple-500 focus:border-transparent'
                    }`}
                    placeholder="alex@example.com"
                    required
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                    <span>⚠️</span>
                    Please enter a valid email for updates and access
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="sub-phone" className="block text-sm font-medium text-gray-300 mb-2">
                  Phone (optional)
                </label>
                <input
                  type="tel"
                  id="sub-phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-900 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  placeholder="(555) 123-4567"
                />
              </div>

              <div>
                <label htmlFor="sub-city" className="block text-sm font-medium text-gray-300 mb-2">
                  Where Do You Go Out? *
                </label>
                <p className="text-xs text-gray-400 mb-2">🏙️ City where you'd use LitLinkX most</p>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    id="sub-city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                      errors.city 
                        ? 'border-red-500 focus:ring-red-500' 
                        : 'border-gray-600 focus:ring-purple-500 focus:border-transparent'
                    }`}
                    placeholder="e.g., Manhattan, Brooklyn, Los Angeles"
                    required
                  />
                </div>
                {errors.city && (
                  <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                    <span>⚠️</span>
                    Please tell us your nightlife city
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="referral-source" className="block text-sm font-medium text-gray-300 mb-2">
                  How'd You Find Us? (optional)
                </label>
                <p className="text-xs text-gray-400 mb-2">💡 Helps us understand our community better</p>
                <input
                  type="text"
                  id="referral-source"
                  name="referral_source"
                  value={formData.referral_source}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-900 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  placeholder="e.g., Instagram, friend recommendation, TikTok"
                />
              </div>

              <div>
                <label htmlFor="sub-comments" className="block text-sm font-medium text-gray-300 mb-2">
                  Any Questions or Special Requests? (optional)
                </label>
                <p className="text-xs text-gray-400 mb-2">💬 We love feedback and questions!</p>
                <textarea
                  id="sub-comments"
                  name="comments"
                  value={formData.comments}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-3 bg-slate-900 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 resize-none"
                  placeholder="e.g., 'Really excited about the LitBands feature!' or 'When will this be available in Chicago?'"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-bold text-lg rounded-full hover:scale-105 hover:shadow-[0_0_30px_rgba(139,92,246,0.5)] transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Securing Your Spot...
                  </div>
                ) : (
                  'Get My Early Access'
                )}
              </button>
            </form>

            {/* Success/Error Messages */}
            {submitStatus === 'success' && (
              <div className="mt-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                <p className="text-green-400 font-medium">🎉 You're in! Welcome to the LitLinkX early access community. Watch your inbox for exclusive updates!</p>
              </div>
            )}

            {submitStatus === 'error' && (
              <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                <p className="text-red-400 font-medium">⚠️ Something went wrong. Please try again or email us at Admin@litlinkxhub.com</p>
              </div>
            )}

            {/* Disclaimer */}
            <div className="mt-6 p-4 bg-slate-800/50 rounded-lg border border-slate-600">
              <p className="text-xs text-gray-400 leading-relaxed">
                💳 <strong>No payment required today</strong> - this is just your early access application. 
                <br />⭐ <strong>Exclusive tiers</strong> (Gold/Platinum/Diamond) require approval. 
                <br />📧 <strong>Secure checkout link</strong> sent when the app launches. 
                <br />🎯 <strong>Monthly perk credits</strong> earned as LitPoints and redeemable at partner venues.
                <br /><span className="text-xs mt-2 block italic">All perks subject to change. This is a preview of our upcoming launch.</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SubscriptionSection;