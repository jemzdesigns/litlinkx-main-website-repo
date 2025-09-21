import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  Instagram, 
  Music, 
  Star, 
  Users, 
  TrendingUp, 
  Award, 
  Mail, 
  CheckCircle,
  Crown,
  Sparkles,
  Heart,
  Globe,
  Camera,
  Coffee,
  Zap
} from 'lucide-react';
import SectionBackground from './SectionBackground';
import { insertAmbassadorApplication, type AmbassadorApplication } from '../lib/supabase';
import { validateEmail, validateRequired, sanitizeInput, rateLimiter } from '../utils/validation';

const AmbassadorSection = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showApplication, setShowApplication] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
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
  const sectionRef = useRef<HTMLElement>(null);

  const testimonials = [
    {
      name: "Alex Chen",
      role: "DJ & Content Creator",
      followers: "125K",
      platform: "Instagram",
      quote: "LitLinkX changed how I connect with my audience. The analytics help me understand what vibes with my followers.",
      earnings: "$3,200/month"
    },
    {
      name: "Maya Rodriguez",
      role: "Nightlife Photographer",
      followers: "89K",
      platform: "TikTok",
      quote: "Being an ambassador means exclusive access to the hottest events and getting paid to party!",
      earnings: "$2,800/month"
    },
    {
      name: "Jordan Kim",
      role: "Party Planner",
      followers: "67K",
      platform: "Twitter",
      quote: "The referral system is insane. I've earned more from LitLinkX than my day job some months.",
      earnings: "$4,100/month"
    }
  ];

  const benefits = [
    { icon: Star, title: "Exclusive Events", description: "VIP access to partner venues and special events" },
    { icon: TrendingUp, title: "Earnings Program", description: "Commission on referrals + monthly bonuses" },
    { icon: Crown, title: "Early Access", description: "First to try new features and LitBand prototypes" },
    { icon: Award, title: "Recognition", description: "Featured content and ambassador spotlights" },
    { icon: Users, title: "Community", description: "Connect with other influencers and creators" },
    { icon: Zap, title: "Content Support", description: "Professional photo/video support for content" }
  ];

  const requirements = [
    "Active social media presence (1K+ followers on any platform)",
    "Regular nightlife participation in target cities",
    "Authentic engagement with followers",
    "Professional content creation skills",
    "Passion for nightlife and social technology"
  ];

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Cycle through testimonials
  useEffect(() => {
    if (isVisible) {
      const interval = setInterval(() => {
        setCurrentTestimonial(prev => (prev + 1) % testimonials.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isVisible]);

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
      setSubmitMessage('🎉 Your ambassador application has been submitted! We\'ll review and contact you within 48 hours if selected.');
      
      setFormData({
        email: '', instagram_handle: '', tiktok_handle: '', twitter_handle: '',
        facebook_profile: '', linkedin_profile: '', youtube_channel: '', snapchat_handle: '',
        is_dj: false, is_bartender: false, is_other: false, other_role: ''
      });
      setErrors({});
      
    } catch (error: any) {
      console.error('Ambassador application error:', error);
      setSubmitStatus('error');
      setSubmitMessage('Failed to submit application. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
    <section
      ref={sectionRef} 
      id="ambassador-section"
      className="ambassador-section section-base section-shadow section-fade-in section-fade-out relative overflow-hidden min-h-screen section-separator"
      style={{
        display: 'block',
        visibility: 'visible',
        opacity: 1,
        position: 'relative',
        zIndex: 2,
        width: '100%',
        minHeight: 'auto',
        padding: '4rem 0'
      }}
    >
      <SectionBackground src="/images/llx-section-bg.png" />
      
      <div className="relative z-10 section-container" style={{ position: 'relative', zIndex: 10, width: '100%', padding: '0 1rem' }}>
        {/* Header */}
        <div className={`text-center section-spacing-xl transform transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <div className="flex items-center justify-center gap-3 mb-4">
            <Mic className="w-12 h-12 text-magenta-pink animate-pulse" />
            <Sparkles className="w-8 h-8 text-electric-blue animate-twinkle" />
          </div>
          <h2 className="section-title bg-gradient-to-r from-magenta-pink to-electric-blue bg-clip-text text-transparent">
            🎤 Ambassador Program
          </h2>
          <p className="section-subtitle">
            Turn your influence into income. Join elite creators earning $2K-5K monthly while accessing exclusive events.
          </p>
        </div>

        {!showApplication ? (
          <>
            {/* Benefits Grid */}
            <div className={`grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16 transform transition-all duration-1000 delay-300 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
              {benefits.map((benefit, index) => (
                <div 
                  key={index}
                  className="cyberpunk-card rounded-2xl p-6 border border-magenta-pink/30 hover:border-magenta-pink/50 transition-all duration-300 hover:scale-105"
                  style={{
                    visibility: 'visible',
                    opacity: 1,
                    position: 'relative'
                  }}
                >
                  <div className="text-center">
                    <div className="p-4 bg-magenta-pink/20 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                      <benefit.icon className="text-magenta-pink w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">{benefit.title}</h3>
                    <p className="text-cyber-gray">{benefit.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Testimonials Carousel */}
            <div className={`mb-16 transform transition-all duration-1000 delay-500 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
              <div className="cyberpunk-card rounded-3xl p-8 border border-electric-blue/30 hover:border-electric-blue/50 transition-all duration-300 max-w-4xl mx-auto">
                <h3 className="text-2xl font-bold text-white mb-8 text-center">Ambassador Success Stories</h3>
                
                <div className="relative h-64 overflow-hidden">
                  {testimonials.map((testimonial, index) => (
                    <div
                      key={index}
                      className={`absolute inset-0 transition-all duration-500 ${
                        index === currentTestimonial ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'
                      }`}
                    >
                      <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-6 h-full">
                        <div className="flex items-start gap-4 mb-4">
                          <div className="p-3 bg-electric-blue/20 rounded-full">
                            <Star className="w-6 h-6 text-electric-blue" />
                          </div>
                          <div>
                            <h4 className="text-xl font-bold text-white">{testimonial.name}</h4>
                            <p className="text-cyber-gray">{testimonial.role}</p>
                            <p className="text-sm text-electric-blue">{testimonial.followers} followers on {testimonial.platform}</p>
                          </div>
                        </div>
                        
                        <blockquote className="text-lg text-gray-200 mb-4 italic">
                          "{testimonial.quote}"
                        </blockquote>
                        
                        <div className="flex justify-between items-center">
                          <div className="text-green-400 font-bold text-lg">
                            {testimonial.earnings} earned
                          </div>
                          <div className="flex gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="flex justify-center gap-2 mt-6">
                  {testimonials.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentTestimonial(index)}
                      className={`w-3 h-3 rounded-full transition-all duration-300 ${
                        index === currentTestimonial ? 'bg-electric-blue scale-125' : 'bg-gray-600'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Requirements Section */}
            <div className={`mb-16 transform transition-all duration-1000 delay-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
              <div className="cyberpunk-card rounded-3xl p-8 border border-purple-500/30 hover:border-purple-500/50 transition-all duration-300 max-w-3xl mx-auto">
                <h3 className="text-2xl font-bold text-white mb-6 text-center flex items-center justify-center gap-3">
                  <Award className="w-6 h-6 text-purple-400" />
                  Ambassador Requirements
                </h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-lg font-bold text-white mb-4">What We're Looking For:</h4>
                    <ul className="space-y-3">
                      {requirements.map((requirement, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                          <span className="text-cyber-gray">{requirement}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-bold text-white mb-4">Ideal Roles:</h4>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg">
                        <Music className="w-5 h-5 text-blue-400" />
                        <span className="text-white">DJs & Music Producers</span>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg">
                        <Coffee className="w-5 h-5 text-orange-400" />
                        <span className="text-white">Bartenders & Mixologists</span>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg">
                        <Camera className="w-5 h-5 text-pink-400" />
                        <span className="text-white">Content Creators</span>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg">
                        <Users className="w-5 h-5 text-purple-400" />
                        <span className="text-white">Event Organizers</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <div className={`text-center transform transition-all duration-1000 delay-900 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
              <button
                onClick={() => setShowApplication(true)}
                className="px-8 py-4 bg-gradient-to-r from-magenta-pink to-purple-600 text-white font-bold text-xl rounded-full hover:scale-105 hover:shadow-[0_0_30px_rgba(255,0,128,0.5)] transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-magenta-pink/50"
              >
                Apply to Become an Ambassador
              </button>
              <p className="text-cyber-gray mt-4">
                Join 500+ creators earning while they party
              </p>
            </div>
          </>
        ) : (
          /* Application Form */
          <div className="max-w-2xl mx-auto">
            <div className="cyberpunk-card rounded-3xl p-8 border border-magenta-pink/30 hover:border-magenta-pink/50 transition-all duration-300">
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold text-white mb-4">Ambassador Application</h3>
                <p className="text-lg text-cyber-light">Ready to turn your influence into income? Let's get started!</p>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="ambassador-email" className="block text-sm font-medium text-gray-300 mb-2">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="email"
                      id="ambassador-email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                        errors.email ? 'border-red-500 focus:ring-red-500' : 'border-gray-600 focus:ring-magenta-pink'
                      }`}
                      placeholder="your@email.com"
                      required
                    />
                  </div>
                  {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email}</p>}
                </div>

                {/* Social Media Handles */}
                <div>
                  <h4 className="text-lg font-bold text-white mb-4">Your Social Media Presence *</h4>
                  <p className="text-sm text-gray-400 mb-4">Add at least one platform where you're most active</p>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    {[
                      { key: 'instagram_handle', label: 'Instagram', icon: Instagram, placeholder: '@username' },
                      { key: 'tiktok_handle', label: 'TikTok', icon: Music, placeholder: '@username' },
                      { key: 'twitter_handle', label: 'Twitter/X', icon: Globe, placeholder: '@username' },
                      { key: 'youtube_channel', label: 'YouTube', icon: Camera, placeholder: 'Channel name or @handle' },
                    ].map((platform) => (
                      <div key={platform.key}>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          {platform.label}
                        </label>
                        <div className="relative">
                          <platform.icon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                          <input
                            type="text"
                            name={platform.key}
                            value={formData[platform.key as keyof typeof formData] as string}
                            onChange={handleChange}
                            className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-magenta-pink"
                            placeholder={platform.placeholder}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  {errors.social && <p className="mt-2 text-sm text-red-400">{errors.social}</p>}
                </div>

                {/* Role Selection */}
                <div>
                  <h4 className="text-lg font-bold text-white mb-4">What Do You Do in Nightlife? *</h4>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg cursor-pointer hover:bg-slate-700/50 transition-colors">
                      <input
                        type="checkbox"
                        name="is_dj"
                        checked={formData.is_dj}
                        onChange={handleChange}
                        className="w-5 h-5 text-magenta-pink bg-slate-700 border-gray-600 rounded focus:ring-magenta-pink"
                      />
                      <Music className="w-5 h-5 text-blue-400" />
                      <span className="text-white">DJ / Music Producer</span>
                    </label>
                    
                    <label className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg cursor-pointer hover:bg-slate-700/50 transition-colors">
                      <input
                        type="checkbox"
                        name="is_bartender"
                        checked={formData.is_bartender}
                        onChange={handleChange}
                        className="w-5 h-5 text-magenta-pink bg-slate-700 border-gray-600 rounded focus:ring-magenta-pink"
                      />
                      <Coffee className="w-5 h-5 text-orange-400" />
                      <span className="text-white">Bartender / Mixologist</span>
                    </label>
                    
                    <label className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg cursor-pointer hover:bg-slate-700/50 transition-colors">
                      <input
                        type="checkbox"
                        name="is_other"
                        checked={formData.is_other}
                        onChange={handleChange}
                        className="w-5 h-5 text-magenta-pink bg-slate-700 border-gray-600 rounded focus:ring-magenta-pink"
                      />
                      <Users className="w-5 h-5 text-purple-400" />
                      <span className="text-white">Other (specify below)</span>
                    </label>
                    
                    {formData.is_other && (
                      <input
                        type="text"
                        name="other_role"
                        value={formData.other_role}
                        onChange={handleChange}
                        placeholder="e.g., Event Photographer, Party Planner, Venue Manager..."
                        className="w-full px-4 py-3 bg-slate-900 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-magenta-pink ml-8"
                      />
                    )}
                  </div>
                  {errors.role && <p className="mt-2 text-sm text-red-400">{errors.role}</p>}
                  {errors.other_role && <p className="mt-2 text-sm text-red-400">{errors.other_role}</p>}
                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setShowApplication(false)}
                    className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-all duration-300"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-2 py-3 bg-gradient-to-r from-magenta-pink to-purple-600 text-white font-bold rounded-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </form>

              {/* Success/Error Messages */}
              {submitStatus === 'success' && (
                <div className="mt-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <p className="text-green-400 font-medium">{submitMessage}</p>
                </div>
              )}

              {submitStatus === 'error' && (
                <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <p className="text-red-400 font-medium">⚠️ {submitMessage}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default AmbassadorSection;