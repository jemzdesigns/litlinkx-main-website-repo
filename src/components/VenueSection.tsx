import React, { useEffect, useState, useRef } from 'react';
import { Shield, BarChart3, Calendar, QrCode, Users, Zap, DollarSign, TrendingUp, Mail, Building, Smartphone, User } from 'lucide-react';
import { insertVenueInquiry } from '../lib/supabase';
import { ErrorMessage, SuccessMessage } from './ErrorMessage';
import { AppError } from '../utils/errorHandling';
import { enhancedInsertVenueInquiry } from '../utils/enhancedSupabase';
import { validateEmail, validateRequired, validatePhone, validateNumber, sanitizeInput, formatPhone, rateLimiter } from '../utils/validation';

const VenueSection = () => {
  const [isVisible, setIsVisible] = useState(false);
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
  const sectionRef = useRef<HTMLElement>(null);
  
  // Dynamic analytics dashboard state
  const [dashboardView, setDashboardView] = useState('overview');
  const [liveMetrics, setLiveMetrics] = useState({
    currentCapacity: 73,
    checkInsToday: 247,
    revenue: 8420,
    averageStay: 2.4,
    topGenre: 'House',
    peakHour: '11:30 PM'
  });
  const [activeChart, setActiveChart] = useState(0);
  const [heatmapData, setHeatmapData] = useState([
    { zone: 'Bar Area', occupancy: 85, revenue: 3200 },
    { zone: 'Dance Floor', occupancy: 92, revenue: 2100 },
    { zone: 'VIP Lounge', occupancy: 67, revenue: 2800 },
    { zone: 'Rooftop', occupancy: 45, revenue: 320 }
  ]);
  const [selectedTimeRange, setSelectedTimeRange] = useState('tonight');

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio > 0.1) {
          setIsVisible(true);
        }
      },
      { 
        threshold: [0.1, 0.3, 0.5],
        rootMargin: '50px 0px -50px 0px'
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
      observer.disconnect();
    };
  }, []);

  // Animate live metrics
  useEffect(() => {
    if (isVisible) {
      const interval = setInterval(() => {
        setLiveMetrics(prev => ({
          ...prev,
          currentCapacity: Math.max(60, Math.min(95, prev.currentCapacity + (Math.random() - 0.5) * 4)),
          checkInsToday: prev.checkInsToday + Math.floor(Math.random() * 3),
          revenue: prev.revenue + Math.floor(Math.random() * 50),
          averageStay: Math.max(2.0, Math.min(3.5, prev.averageStay + (Math.random() - 0.5) * 0.1))
        }));
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isVisible]);

  // Cycle through chart views
  useEffect(() => {
    if (isVisible && dashboardView === 'analytics') {
      const interval = setInterval(() => {
        setActiveChart(prev => (prev + 1) % 4);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [isVisible, dashboardView]);

  // Update heatmap data
  useEffect(() => {
    if (isVisible) {
      const interval = setInterval(() => {
        setHeatmapData(prev => prev.map(zone => ({
          ...zone,
          occupancy: Math.max(30, Math.min(100, zone.occupancy + (Math.random() - 0.5) * 8)),
          revenue: zone.revenue + Math.floor(Math.random() * 100)
        })));
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isVisible]);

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
      setSubmitMessage('Thank you for your interest! Our venue partnership team will contact you within 24 hours.');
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
      
    } catch (error: any) {
      setSubmitStatus('error');
      setSubmitError(error as AppError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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

  const keyFeatures = [
    {
      icon: BarChart3,
      title: "Real-Time Heatmap Access",
      description: "Monitor crowd levels, energy, and venue atmosphere in real-time with AI-powered analytics"
    },
    {
      icon: Calendar,
      title: "Event Management Suite",
      description: "Create, promote, and manage events with integrated ticketing and guest list management"
    },
    {
      icon: QrCode,
      title: "QR Code & NFC Check-In System",
      description: "Streamline entry with contactless check-ins and automatic LitPoints distribution"
    },
    {
      icon: Users,
      title: "Customer Analytics Dashboard",
      description: "Deep insights into customer demographics, preferences, and behavior patterns"
    },
    {
      icon: Zap,
      title: "Smart Promotions Engine",
      description: "AI-driven promotional campaigns that target the right audience at the perfect time"
    },
    {
      icon: DollarSign,
      title: "Revenue Optimization Tools",
      description: "Dynamic pricing, loyalty programs, and cashless payment integration"
    },
    {
      icon: TrendingUp,
      title: "Performance Metrics",
      description: "Track key performance indicators, customer satisfaction, and business growth"
    },
    {
      icon: Smartphone,
      title: "Mobile Command Center",
      description: "Manage your venue operations from anywhere with our mobile-first dashboard"
    }
  ];

  const perfectForCategories = [
    "🍸 Bars & Nightclubs",
    "🎵 Music Venues & Concert Halls", 
    "🍻 Breweries & Pubs",
    "🎭 Entertainment Complexes",
    "🏨 Hotels with Nightlife",
    "🎪 Event Spaces & Pop-ups"
  ];

  return (
    <section
      ref={sectionRef} 
      id="venue-section"
      className="venue-section section-base section-shadow section-fade-in section-fade-out dark-tint-overlay bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden flowing-lines section-separator"
      style={{
        backgroundImage: 'url("ChatGPT Image Aug 2, 2025, 06_59_39 PM.png")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        minHeight: '100vh',
        visibility: 'visible',
        opacity: 1
      }}
      data-section="venue"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60 pointer-events-none"></div>
      
      <div className="relative z-10 section-container">
        {/* Header Section */}
        <div className={`text-center section-spacing-xl transform transition-all duration-1000 will-change-transform ${
          isVisible ? 'translate-y-0 opacity-100 visible' : 'translate-y-20 opacity-0'
        }`}>
          <div className="mb-8">
            <Shield className="w-16 h-16 text-purple-400 mx-auto mb-6 animate-pulse" style={{ filter: 'drop-shadow(0 0 20px #8B5CF6)' }} />
            <h2 id="venue-section-heading" className="section-title bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
              🔐 Venue Portal
            </h2>
            <p className="text-2xl font-bold text-white mb-4">Your Command Center for the Nightlife Revolution</p>
            <p className="section-subtitle">
              Transform your venue into a data-driven powerhouse. Join the LitLinkX network and revolutionize how you connect with customers, optimize operations, and maximize revenue.
            </p>
            <a href="#venue-pilot-form" className="inline-flex mt-6 rounded-xl border border-purple-300 bg-purple-800 px-5 py-3 font-bold text-white hover:bg-purple-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-200">
              Apply for the venue pilot
            </a>
          </div>
        </div>

        {/* Analytics Dashboard Preview */}
        <div className={`grid lg:grid-cols-2 xl:grid-cols-2 gap-8 mb-16 transform transition-all duration-1000 delay-300 will-change-transform ${
          isVisible ? 'translate-y-0 opacity-100 visible' : 'translate-y-20 opacity-0'
        }`}>
          {/* Live Dashboard Preview */}
          <div className="cyberpunk-card rounded-3xl p-8 border border-electric-blue/30 hover:border-electric-blue/50 transition-all duration-300">
            <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <BarChart3 className="w-6 h-6 text-electric-blue animate-pulse" />
              Live Venue Analytics Dashboard
            </h3>
            
            {/* Dashboard Navigation */}
            <div className="flex gap-2 mb-6">
              {['overview', 'analytics', 'heatmap'].map((view) => (
                <button
                  key={view}
                  onClick={() => setDashboardView(view)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                    dashboardView === view
                      ? 'bg-electric-blue text-black'
                      : 'text-gray-400 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  {view.charAt(0).toUpperCase() + view.slice(1)}
                </button>
              ))}
            </div>

            {/* Dashboard Content */}
            <div className="bg-slate-900/80 rounded-2xl p-6 min-h-96">
              {dashboardView === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                      <div className="text-3xl font-bold text-electric-blue animate-pulse">
                        {Math.round(liveMetrics.currentCapacity)}%
                      </div>
                      <div className="text-sm text-gray-400">Current Capacity</div>
                      <div className="w-full bg-slate-700 rounded-full h-2 mt-2">
                        <div 
                          className="bg-gradient-to-r from-electric-blue to-cyan-400 h-2 rounded-full transition-all duration-1000"
                          style={{ width: `${Math.round(liveMetrics.currentCapacity)}%` }}
                        />
                      </div>
                    </div>
                    
                    <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                      <div className="text-3xl font-bold text-green-400">
                        {liveMetrics.checkInsToday}
                      </div>
                      <div className="text-sm text-gray-400">Check-ins Today</div>
                      <div className="text-xs text-green-400 mt-1">↗ +12 last hour</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-yellow-400">
                        ${liveMetrics.revenue.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-400">Revenue Today</div>
                      <div className="text-xs text-yellow-400 mt-1">💰 Above Target</div>
                    </div>
                    
                    <div className="bg-slate-800/50 rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold text-purple-400">
                        {liveMetrics.averageStay.toFixed(1)}h
                      </div>
                      <div className="text-sm text-gray-400">Avg Stay Time</div>
                      <div className="text-xs text-purple-400 mt-1">🕒 Peak Efficiency</div>
                    </div>
                  </div>
                  
                  <div className="bg-slate-800/50 rounded-lg p-4">
                    <h4 className="text-white font-semibold mb-3">Live Activity Feed</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">🎵 Top Genre Tonight:</span>
                        <span className="text-electric-blue font-semibold">{liveMetrics.topGenre}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">🔥 Peak Hour:</span>
                        <span className="text-magenta-pink font-semibold">{liveMetrics.peakHour}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">👥 VIP Requests:</span>
                        <span className="text-yellow-400 font-semibold">7 pending</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {dashboardView === 'analytics' && (
                <div className="space-y-6">
                  <div className="text-center mb-4">
                    <h4 className="text-white font-bold mb-2">Revenue Analytics</h4>
                    <div className="flex justify-center gap-2">
                      {['tonight', 'week', 'month'].map((range) => (
                        <button
                          key={range}
                          onClick={() => setSelectedTimeRange(range)}
                          className={`px-3 py-1 rounded text-xs ${
                            selectedTimeRange === range
                              ? 'bg-electric-blue text-black'
                              : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          {range}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="relative h-48 bg-slate-800/30 rounded-xl p-4">
                    {/* Animated Revenue Chart */}
                    <div className="absolute inset-4">
                      <div className="grid grid-cols-7 h-full items-end gap-1">
                        {[65, 78, 82, 45, 91, 88, 94].map((value, index) => (
                          <div
                            key={index}
                            className={`transition-all duration-1000 rounded-t-sm ${
                              activeChart === Math.floor(index / 2)
                                ? 'bg-gradient-to-t from-electric-blue to-cyan-400 shadow-[0_0_15px_#00D4FF]'
                                : 'bg-gradient-to-t from-slate-600 to-slate-500'
                            }`}
                            style={{ 
                              height: `${value}%`,
                              animationDelay: `${index * 200}ms`
                            }}
                          />
                        ))}
                      </div>
                      
                      {/* Chart Labels */}
                      <div className="absolute -bottom-6 left-0 right-0 grid grid-cols-7 text-xs text-gray-500 text-center">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                          <span key={day}>{day}</span>
                        ))}
                      </div>
                    </div>
                    
                    {/* Chart Stats Overlay */}
                    <div className="absolute top-4 right-4 bg-slate-800/80 rounded-lg p-3 border border-electric-blue/20">
                      <div className="text-xs text-gray-400 mb-1">Weekly Revenue</div>
                      <div className="text-lg font-bold text-electric-blue">${(liveMetrics.revenue * 7).toLocaleString()}</div>
                      <div className="text-xs text-green-400">↗ +18% vs last week</div>
                    </div>
                  </div>
                  
                  {/* Customer Insights */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-800/50 rounded-lg p-4">
                      <h5 className="text-white font-semibold mb-3">Customer Demographics</h5>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">21-25 years</span>
                          <span className="text-cyan-400">34%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">26-30 years</span>
                          <span className="text-purple-400">28%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">31-35 years</span>
                          <span className="text-pink-400">22%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">36+ years</span>
                          <span className="text-yellow-400">16%</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-slate-800/50 rounded-lg p-4">
                      <h5 className="text-white font-semibold mb-3">Popular Times</h5>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-400">🌅 Early (6-9 PM)</span>
                          <div className="w-16 bg-slate-700 rounded-full h-2">
                            <div className="bg-blue-400 h-2 rounded-full" style={{ width: '25%' }} />
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-400">🔥 Prime (9-12 AM)</span>
                          <div className="w-16 bg-slate-700 rounded-full h-2">
                            <div className="bg-red-400 h-2 rounded-full" style={{ width: '95%' }} />
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-400">🌙 Late (12-3 AM)</span>
                          <div className="w-16 bg-slate-700 rounded-full h-2">
                            <div className="bg-purple-400 h-2 rounded-full" style={{ width: '70%' }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {dashboardView === 'heatmap' && (
                <div className="space-y-6">
                  <h4 className="text-white font-bold text-center">Live Zone Analytics</h4>
                  
                  {/* Interactive Venue Heatmap */}
                  <div className="relative bg-slate-800/30 rounded-xl p-4 h-64">
                    {/* Venue Layout */}
                    <div className="relative h-full">
                      {heatmapData.map((zone, index) => (
                        <div
                          key={zone.zone}
                          className="absolute cursor-pointer group"
                          style={{
                            left: `${[20, 60, 15, 65][index]}%`,
                            top: `${[30, 25, 70, 65][index]}%`,
                            transform: 'translate(-50%, -50%)'
                          }}
                        >
                          {/* Zone Heat Indicator */}
                          <div
                            className={`w-16 h-16 rounded-lg border-2 transition-all duration-500 ${
                              zone.occupancy > 80 ? 'border-red-400 bg-red-400/20' :
                              zone.occupancy > 60 ? 'border-orange-400 bg-orange-400/20' :
                              'border-blue-400 bg-blue-400/20'
                            }`}
                            style={{
                              boxShadow: `0 0 20px ${
                                zone.occupancy > 80 ? 'rgba(248, 113, 113, 0.6)' :
                                zone.occupancy > 60 ? 'rgba(251, 146, 60, 0.6)' :
                                'rgba(96, 165, 250, 0.6)'
                              }`
                            }}
                          >
                            <div className="h-full flex items-center justify-center">
                              <div className="text-center">
                                <div className={`text-lg font-bold ${
                                  zone.occupancy > 80 ? 'text-red-400' :
                                  zone.occupancy > 60 ? 'text-orange-400' :
                                  'text-blue-400'
                                }`}>
                                  {Math.round(zone.occupancy)}%
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Zone Tooltip */}
                          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                            <div className="bg-slate-800 text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap border border-gray-600">
                              <div className="font-bold text-electric-blue">{zone.zone}</div>
                              <div className="text-gray-300">{zone.occupancy}% occupied</div>
                              <div className="text-green-400">${zone.revenue} revenue</div>
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      {/* Venue Floor Plan Outline */}
                      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
                        <path
                          d="M5 10 L95 10 L95 85 L75 85 L75 95 L25 95 L25 85 L5 85 Z"
                          fill="none"
                          stroke="rgba(255, 255, 255, 0.1)"
                          strokeWidth="0.8"
                          strokeDasharray="2,2"
                        />
                        <text x="50" y="15" textAnchor="middle" fill="rgba(255, 255, 255, 0.3)" fontSize="3">
                          Venue Floor Plan
                        </text>
                      </svg>
                    </div>
                  </div>
                  
                  {/* Zone Performance Summary */}
                  <div className="space-y-2">
                    {heatmapData.map((zone, index) => (
                      <div key={zone.zone} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${
                            zone.occupancy > 80 ? 'bg-red-400' :
                            zone.occupancy > 60 ? 'bg-orange-400' :
                            'bg-blue-400'
                          } animate-pulse`} />
                          <span className="text-white font-medium">{zone.zone}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-300">{zone.occupancy}% | ${zone.revenue}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Key Features List */}
          <div className="space-y-4">
            {keyFeatures.map((feature, index) => (
            <div 
              key={index}
              className={`cyberpunk-card rounded-2xl p-4 border border-purple-500/20 hover:border-purple-500/40 transition-all duration-300 hover:scale-105 transform transition-all duration-1000 ${
                isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'
              }`}
              style={{ 
                animationDelay: `${index * 100}ms`,
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), 0 0 20px rgba(139, 92, 246, 0.1)',
                visibility: 'visible'
              }}
            >
              <div className="flex items-center gap-4">
                <div className="p-2 bg-purple-500/20 rounded-lg flex-shrink-0" style={{ border: '1px solid #8B5CF6', boxShadow: '0 0 10px rgba(139, 92, 246, 0.3)' }}>
                  <feature.icon className="text-purple-400 w-6 h-6" style={{ filter: 'drop-shadow(0 0 8px #8B5CF6)' }} />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-white mb-1">{feature.title}</h3>
                  <p className="text-cyber-gray text-sm leading-relaxed">{feature.description}</p>
                </div>
              </div>
            </div>
            ))}
          </div>
        </div>

        {/* Perfect For Section */}
        <div className={`mb-16 transform transition-all duration-1000 delay-700 will-change-transform ${
          isVisible ? 'translate-y-0 opacity-100 visible' : 'translate-y-20 opacity-0'
        }`}>
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold text-white mb-6">Perfect For</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {perfectForCategories.map((category, index) => (
                <div 
                  key={index}
                  className="cyberpunk-card rounded-xl p-4 border border-pink-500/20 hover:border-pink-500/40 transition-all duration-300 text-center"
                  style={{ boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)' }}
                >
                  <p className="text-lg text-white font-semibold">{category}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Join Network Section */}
        <div className={`transform transition-all duration-1000 delay-900 will-change-transform ${
          isVisible ? 'scale-100 opacity-100 visible' : 'scale-95 opacity-0'
        }`}>
          <div className="max-w-2xl mx-auto">
            <div className="cyberpunk-card rounded-3xl p-8 border border-purple-500/30 hover:border-purple-500/50 transition-all duration-300" style={{ 
              boxShadow: '0 12px 48px rgba(0, 0, 0, 0.5), 0 0 30px rgba(139, 92, 246, 0.2)',
              visibility: 'visible',
              position: 'relative'
            }}>
              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold text-white mb-4">Join the LitLinkX Network</h3>
                <p className="text-lg text-cyber-light">Ready to revolutionize your venue? Get started today and become part of the future of nightlife.</p>
              </div>
              
              <form id="venue-pilot-form" onSubmit={handleSubmit} className="space-y-6 scroll-mt-8">
                <div>
                  <label htmlFor="venue-name" className="block text-sm font-medium text-gray-300 mb-2">
                    What's Your Venue Called? *
                  </label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      id="venue-name"
                      name="venue_name"
                      value={formData.venue_name}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                        errors.venue_name 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-gray-600 focus:ring-purple-500 focus:border-transparent'
                      }`}
                      placeholder="e.g., The Rooftop Lounge, Studio 54, etc."
                      required
                    />
                  </div>
                  {errors.venue_name && (
                    <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                      <span>⚠️</span>
                      Please tell us your venue's name
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-person" className="block text-sm font-medium text-gray-300 mb-2">
                    Who Should We Speak With? *
                  </label>
                  <p className="text-xs text-gray-400 mb-2">💬 Manager, owner, or decision maker</p>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      id="contact-person"
                      name="contact_person"
                      value={formData.contact_person}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                        errors.contact_person 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-gray-600 focus:ring-purple-500 focus:border-transparent'
                      }`}
                      placeholder="e.g., Maria Rodriguez, General Manager"
                      required
                    />
                  </div>
                  {errors.contact_person && (
                    <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                      <span>⚠️</span>
                      Please provide a contact person's name
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="venue-email" className="block text-sm font-medium text-gray-300 mb-2">
                    Business Email *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="email"
                      id="venue-email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                        errors.email 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-gray-600 focus:ring-purple-500 focus:border-transparent'
                      }`}
                      placeholder="manager@yourclub.com"
                      required
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-400">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-300 mb-2">
                    Contact Number *
                  </label>
                  <div className="relative">
                    <Smartphone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                        errors.phone 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-gray-600 focus:ring-purple-500 focus:border-transparent'
                      }`}
                      placeholder="(555) 123-4567"
                      required
                    />
                  </div>
                  {errors.phone && (
                    <p className="mt-1 text-sm text-red-400">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="venue-capacity" className="block text-sm font-medium text-gray-300 mb-2">
                    How Many People Can Your Venue Hold? *
                  </label>
                  <p className="text-xs text-gray-400 mb-2">🎯 Maximum occupancy for optimal experience</p>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="number"
                      id="venue-capacity"
                      name="venue_capacity"
                      value={formData.venue_capacity}
                      onChange={handleChange}
                      min="1"
                      className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                        errors.venue_capacity 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-gray-600 focus:ring-purple-500 focus:border-transparent'
                      }`}
                      placeholder="e.g., 250 people"
                      required
                    />
                  </div>
                  {errors.venue_capacity && (
                    <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                      <span>⚠️</span>
                      Please enter your venue's capacity
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="location" className="block text-sm font-medium text-gray-300 mb-2">
                    Location *
                  </label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                        errors.location 
                          ? 'border-red-500 focus:ring-red-500' 
                          : 'border-gray-600 focus:ring-purple-500 focus:border-transparent'
                      }`}
                      placeholder="e.g., Manhattan, NYC"
                      required
                    />
                  </div>
                  {errors.location && (
                    <p className="mt-1 text-sm text-red-400">{errors.location}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="additional-requirements" className="block text-sm font-medium text-gray-300 mb-2">
                    Anything Else We Should Know? <span className="text-xs text-gray-500">({formData.additional_requirements.length}/1000 characters)</span>
                  </label>
                  <p className="text-xs text-gray-400 mb-2">💭 Current tech setup, special requirements, questions...</p>
                  <textarea
                    id="additional-requirements"
                    name="additional_requirements"
                    value={formData.additional_requirements}
                    onChange={handleChange}
                    maxLength={1000}
                    rows={4}
                    className="w-full px-4 py-3 bg-slate-900 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 resize-none"
                    placeholder="e.g., 'We currently use Square for payments and have WiFi throughout. Interested in the analytics dashboard...' (optional but helpful for our team)"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-bold text-lg rounded-full hover:scale-105 hover:shadow-[0_0_30px_rgba(139,92,246,0.5)] transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center gap-3">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Sending Your Partnership Request...
                    </div>
                  ) : (
                    'Start My Partnership Application'
                  )}
                </button>
              </form>

              {/* Success/Error Messages */}
              {submitStatus === 'success' && submitMessage && (
                <SuccessMessage 
                  message="🚀 Awesome! We're excited to work with you. Our partnership team will call you within 24 hours to get started."
                  className="mt-6"
                />
              )}

              {submitStatus === 'error' && submitError && (
                <ErrorMessage 
                  error={submitError}
                  onRetry={submitError.retryable ? () => handleSubmit({ preventDefault: () => {} } as any) : undefined}
                  className="mt-6"
                />
              )}

              <div className="mt-6 text-center">
                <p className="text-sm text-gray-400">
                  <span className="block">📞 Our partnership team will call you within 24 hours</span>
                 <span className="block text-xs mt-1">Questions? Email us at Admin@litlinkxhub.com</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VenueSection;