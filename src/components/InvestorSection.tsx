import React, { useEffect, useState, useRef } from 'react';
import { Building, Mail, User, MessageSquare, TrendingUp, DollarSign, BarChart3, Globe, Zap, Target, Award, Clock, Users, Star } from 'lucide-react';
import { insertInvestorInquiry } from '../lib/supabase';
import { ErrorMessage, SuccessMessage } from './ErrorMessage';
import { AppError } from '../utils/errorHandling';
import { enhancedInsertInvestorInquiry } from '../utils/enhancedSupabase';
import { validateEmail, validateRequired, validatePhone, validateNumber, sanitizeInput, formatPhone, rateLimiter } from '../utils/validation';

const InvestorSection = () => {
  const [isVisible, setIsVisible] = useState(false);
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
  const [loadError, setLoadError] = useState(false);
  
  // Dynamic state for immersive elements
  const [marketValue, setMarketValue] = useState(468.2);
  const [projectedValue, setProjectedValue] = useState(621.8);
  const [growthRate, setGrowthRate] = useState(3.2);
  const [selectedInvestment, setSelectedInvestment] = useState(100000);
  const [calculatedROI, setCalculatedROI] = useState(0);
  const [activeMetric, setActiveMetric] = useState(0);
  const [timelineStep, setTimelineStep] = useState(0);
  const [interactiveChart, setInteractiveChart] = useState(0);
  
  const sectionRef = useRef<HTMLElement>(null);

  // Market metrics animation
  const marketMetrics = [
    { label: 'Global Market Size', value: '$468.2B', change: '+3.2%', icon: Globe, color: 'text-blue-400' },
    { label: 'Projected 2030 Value', value: '$621.8B', change: '+32.8%', icon: TrendingUp, color: 'text-green-400' },
    { label: 'NYC Market Share', value: '$36.3B', change: '+2.2%', icon: Building, color: 'text-purple-400' },
    { label: 'Annual Growth Rate', value: '3.2%', change: 'CAGR', icon: BarChart3, color: 'text-orange-400' }
  ];

  // Investment timeline
  const timeline = [
    { phase: 'Seed Round', amount: '$2M', status: 'Current', date: 'Q4 2025' },
    { phase: 'Series A', amount: '$8M', status: 'Projected', date: 'Q2 2026' },
    { phase: 'Series B', amount: '$25M', status: 'Projected', date: 'Q4 2026' },
    { phase: 'Growth Round', amount: '$50M', status: 'Planned', date: 'Q2 2027' }
  ];

  useEffect(() => {
    const startTime = performance.now();
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          const loadTime = performance.now() - startTime;
          console.log(`Investor section loaded in ${loadTime.toFixed(2)}ms`);
        }
      },
      { 
        threshold: 0.1,
        rootMargin: '50px 0px'
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    } else {
      setLoadError(true);
      console.error('Investor section ref not found');
    }

    return () => observer.disconnect();
  }, []);

  // Animate market value counters
  useEffect(() => {
    if (isVisible) {
      const interval = setInterval(() => {
        setMarketValue(prev => {
          const variance = (Math.random() - 0.5) * 2;
          return Math.max(465, Math.min(475, prev + variance));
        });
        setProjectedValue(prev => {
          const variance = (Math.random() - 0.5) * 3;
          return Math.max(618, Math.min(625, prev + variance));
        });
        setGrowthRate(prev => {
          const variance = (Math.random() - 0.5) * 0.2;
          return Math.max(3.0, Math.min(3.5, prev + variance));
        });
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [isVisible]);

  // Cycle through metrics
  useEffect(() => {
    if (isVisible) {
      const interval = setInterval(() => {
        setActiveMetric(prev => (prev + 1) % marketMetrics.length);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [isVisible]);

  // Timeline animation
  useEffect(() => {
    if (isVisible) {
      const interval = setInterval(() => {
        setTimelineStep(prev => (prev + 1) % timeline.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [isVisible]);

  // Interactive chart animation
  useEffect(() => {
    if (isVisible) {
      const interval = setInterval(() => {
        setInteractiveChart(prev => (prev + 1) % 5);
      }, 1500);
      return () => clearInterval(interval);
    }
  }, [isVisible]);

  // ROI Calculator
  useEffect(() => {
    const baseROI = 15; // 15% base annual return
    const marketMultiplier = growthRate / 3.2; // Market growth factor
    const calculatedReturn = baseROI * marketMultiplier;
    const projectedReturn = (selectedInvestment * calculatedReturn) / 100;
    setCalculatedROI(projectedReturn);
  }, [selectedInvestment, growthRate]);

  if (loadError) {
    return (
      <section className="min-h-screen flex items-center justify-center bg-red-900">
        <div className="text-white text-center">
          <h2>Investor Section Load Error</h2>
          <p>Section failed to initialize properly.</p>
        </div>
      </section>
    );
  }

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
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
        contact_number: formatPhone(sanitizeInput(formData.contact_number)),
        investment_amount: parseFloat(formData.investment_amount),
        message: formData.message ? sanitizeInput(formData.message) : undefined
      };
      
      await enhancedInsertInvestorInquiry(sanitizedData);
      
      setSubmitStatus('success');
      setSubmitMessage('Thank you for your interest! Our investment team will contact you within 24 hours.');
      setFormData({ name: '', email: '', contact_number: '', investment_amount: '', message: '' });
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
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const investmentOptions = [50000, 100000, 250000, 500000, 1000000, 2500000];

  return (
    <section
      ref={sectionRef} 
      id="investor-section"
      className="section-base section-shadow section-fade-in section-fade-out dark-tint-overlay bg-deep-space relative overflow-hidden flowing-lines min-h-screen py-24 section-separator"
      style={{
        backgroundImage: 'url("ChatGPT Image Aug 2, 2025, 06_59_39 PM.png")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        visibility: 'visible',
        opacity: 1,
        display: 'block'
      }}
    >
      {/* Enhanced Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Dynamic floating particles */}
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-full animate-float opacity-60"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              backgroundColor: i % 3 === 0 ? '#00D4FF' : i % 3 === 1 ? '#FF0080' : '#FFD700',
              boxShadow: `0 0 8px ${i % 3 === 0 ? '#00D4FF' : i % 3 === 1 ? '#FF0080' : '#FFD700'}`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${Math.random() * 3 + 4}s`
            }}
          />
        ))}
        
        {/* Moving grid lines */}
        <div className="absolute inset-0 opacity-10">
          <div 
            className="absolute inset-0"
            style={{
              backgroundImage: `
                linear-gradient(90deg, transparent 0%, rgba(0, 212, 255, 0.3) 50%, transparent 100%),
                linear-gradient(180deg, transparent 0%, rgba(255, 0, 128, 0.3) 50%, transparent 100%)
              `,
              backgroundSize: '200px 200px',
              animation: 'flow 30s linear infinite'
            }}
          />
        </div>
      </div>
      
      <div className="relative z-10 section-container">
        {/* Enhanced Header with Dynamic Elements */}
        <div className={`text-center section-spacing-xl transform transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <div className="relative mb-8">
            <Building className="w-20 h-20 text-electric-blue mx-auto mb-6" style={{ 
              filter: 'drop-shadow(0 0 30px #00D4FF)',
              animation: 'neonPulse 3s ease-in-out infinite alternate'
            }} />
            
            {/* Floating metrics around the icon */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-4">
              <div className="flex space-x-8">
                <div className="text-center animate-bounce" style={{ animationDelay: '0s' }}>
                  <div className="text-sm font-bold text-green-400">${marketValue.toFixed(1)}B</div>
                  <div className="text-xs text-gray-400">Market</div>
                </div>
                <div className="text-center animate-bounce" style={{ animationDelay: '0.5s' }}>
                  <div className="text-sm font-bold text-orange-400">{growthRate.toFixed(1)}%</div>
                  <div className="text-xs text-gray-400">Growth</div>
                </div>
                <div className="text-center animate-bounce" style={{ animationDelay: '1s' }}>
                  <div className="text-sm font-bold text-purple-400">${projectedValue.toFixed(1)}B</div>
                  <div className="text-xs text-gray-400">2030</div>
                </div>
              </div>
            </div>
          </div>
          
          <h2 id="investor-section-heading" className="section-title neon-text mb-6">
            💼 Investment Command Center
          </h2>
          <p className="section-subtitle">
            Step into the data-driven future of nightlife investment. Real-time market intelligence meets unprecedented growth opportunity.
          </p>
        </div>

        {/* Live Market Dashboard */}
        <div className={`grid lg:grid-cols-4 gap-6 mb-12 transform transition-all duration-1000 delay-200 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          {marketMetrics.map((metric, index) => {
            const IconComponent = metric.icon;
            const isActive = activeMetric === index;
            
            return (
              <div
                key={index}
                className={`cyberpunk-card rounded-2xl p-6 border transition-all duration-500 cursor-pointer hover:scale-105 ${
                  isActive 
                    ? 'border-electric-blue/60 bg-electric-blue/10 shadow-[0_0_30px_rgba(0,212,255,0.3)]' 
                    : 'border-slate-600/30 hover:border-slate-500/50'
                }`}
                onClick={() => setActiveMetric(index)}
              >
                <div className="text-center">
                  <IconComponent className={`w-8 h-8 mx-auto mb-3 transition-all duration-300 ${
                    isActive ? 'text-electric-blue scale-110' : metric.color
                  }`} style={{
                    filter: isActive ? 'drop-shadow(0 0 15px #00D4FF)' : 'none'
                  }} />
                  <div className={`text-2xl font-bold mb-2 transition-all duration-300 ${
                    isActive ? 'text-electric-blue' : 'text-white'
                  }`}>
                    {metric.value}
                  </div>
                  <div className="text-sm text-gray-400 mb-1">{metric.label}</div>
                  <div className={`text-xs font-semibold px-2 py-1 rounded-full ${
                    metric.change.includes('+') ? 'text-green-400 bg-green-500/10' : 'text-blue-400 bg-blue-500/10'
                  }`}>
                    {metric.change}
                  </div>
                </div>
                
                {/* Animated progress bar */}
                <div className="mt-4 h-1 bg-slate-700 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 rounded-full ${
                      isActive ? 'bg-gradient-to-r from-electric-blue to-cyan-400' : 'bg-slate-600'
                    }`}
                    style={{ 
                      width: isActive ? '100%' : `${60 + (index * 10)}%`,
                      boxShadow: isActive ? '0 0 10px #00D4FF' : 'none'
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Investment Calculator */}
        <div className={`mb-16 transform transition-all duration-1000 delay-400 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <div className="cyberpunk-card rounded-3xl p-8 border border-green-500/30 hover:border-green-500/50 transition-all duration-300 bg-gradient-to-br from-slate-900/90 to-slate-800/90">
            <h3 className="text-3xl font-bold text-white mb-8 text-center flex items-center justify-center gap-3">
              <DollarSign className="w-8 h-8 text-green-400" />
              Interactive ROI Calculator
              <Zap className="w-6 h-6 text-yellow-400 animate-pulse" />
            </h3>
            
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Investment Slider */}
              <div className="space-y-6">
                <div>
                  <label className="block text-lg font-semibold text-white mb-4">
                    Your Investment Amount
                  </label>
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    {investmentOptions.map((amount) => (
                      <button
                        key={amount}
                        onClick={() => setSelectedInvestment(amount)}
                        className={`p-3 rounded-lg border transition-all duration-300 text-center ${
                          selectedInvestment === amount
                            ? 'border-green-400 bg-green-400/10 text-green-400 scale-105'
                            : 'border-slate-600 text-gray-300 hover:border-slate-500 hover:scale-102'
                        }`}
                      >
                        <div className="text-sm font-bold">${(amount / 1000).toFixed(0)}K</div>
                      </button>
                    ))}
                  </div>
                  
                  {/* Custom input */}
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">$</span>
                    <input
                      type="number"
                      value={selectedInvestment}
                      onChange={(e) => setSelectedInvestment(parseInt(e.target.value) || 0)}
                      min="50000"
                      step="10000"
                      className="w-full pl-8 pr-4 py-4 bg-slate-800 border border-slate-600 rounded-lg text-white text-lg font-bold focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all duration-300"
                    />
                  </div>
                </div>
              </div>
              
              {/* ROI Display */}
              <div className="space-y-6">
                <div className="text-center">
                  <h4 className="text-xl font-bold text-white mb-4">Projected Annual Returns</h4>
                  <div className="relative">
                    <div className="text-5xl font-bold text-green-400 mb-2 animate-pulse" style={{
                      textShadow: '0 0 30px rgba(34, 197, 94, 0.6)'
                    }}>
                      ${calculatedROI.toLocaleString()}
                    </div>
                    <div className="text-lg text-gray-300">
                      {((calculatedROI / selectedInvestment) * 100).toFixed(1)}% Annual ROI
                    </div>
                    
                    {/* Animated progress ring */}
                    <div className="relative mt-6 mx-auto w-32 h-32">
                      <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          stroke="rgba(71, 85, 105, 0.3)"
                          strokeWidth="8"
                          fill="none"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          stroke="url(#gradient)"
                          strokeWidth="8"
                          fill="none"
                          strokeLinecap="round"
                          strokeDasharray="251.2"
                          strokeDashoffset={251.2 - (251.2 * Math.min((calculatedROI / selectedInvestment), 0.5))}
                          className="transition-all duration-1000"
                        />
                        <defs>
                          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#22C55E" />
                            <stop offset="100%" stopColor="#10B981" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-sm font-bold text-green-400">ROI</div>
                          <div className="text-xs text-gray-400">Target</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Investment Timeline */}
        <div className={`mb-16 transform transition-all duration-1000 delay-600 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <div className="cyberpunk-card rounded-3xl p-8 border border-purple-500/30">
            <h3 className="text-3xl font-bold text-white mb-8 text-center flex items-center justify-center gap-3">
              <Clock className="w-8 h-8 text-purple-400" />
              Investment Timeline & Milestones
            </h3>
            
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-electric-blue via-purple-500 to-magenta-pink rounded-full shadow-[0_0_20px_rgba(139,92,246,0.6)]" />
              
              <div className="space-y-8">
                {timeline.map((phase, index) => {
                  const isActive = timelineStep === index;
                  const isPast = index < timelineStep;
                  const isCurrent = timeline[index].status === 'Current';
                  
                  return (
                    <div
                      key={index}
                      className={`relative flex items-center transition-all duration-500 ${
                        index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'
                      }`}
                    >
                      {/* Timeline node */}
                      <div className={`absolute left-1/2 transform -translate-x-1/2 w-6 h-6 rounded-full border-4 transition-all duration-500 z-10 ${
                        isCurrent 
                          ? 'bg-electric-blue border-electric-blue shadow-[0_0_20px_rgba(0,212,255,0.8)] animate-pulse scale-125' 
                          : isPast 
                          ? 'bg-green-400 border-green-400 shadow-[0_0_15px_rgba(34,197,94,0.6)]'
                          : isActive
                          ? 'bg-purple-400 border-purple-400 shadow-[0_0_15px_rgba(139,92,246,0.6)] scale-110'
                          : 'bg-slate-600 border-slate-500'
                      }`} />
                      
                      {/* Phase card */}
                      <div className={`w-5/12 ${index % 2 === 0 ? 'mr-auto pr-8' : 'ml-auto pl-8'}`}>
                        <div className={`cyberpunk-card rounded-xl p-6 border transition-all duration-500 hover:scale-105 ${
                          isCurrent 
                            ? 'border-electric-blue/60 bg-electric-blue/10 shadow-[0_0_25px_rgba(0,212,255,0.3)]'
                            : isPast
                            ? 'border-green-500/60 bg-green-500/10'
                            : isActive
                            ? 'border-purple-500/60 bg-purple-500/10 shadow-[0_0_20px_rgba(139,92,246,0.3)]'
                            : 'border-slate-600/30'
                        }`}>
                          <div className="flex items-center justify-between mb-3">
                            <h4 className={`font-bold text-lg ${
                              isCurrent ? 'text-electric-blue' : isPast ? 'text-green-400' : isActive ? 'text-purple-400' : 'text-white'
                            }`}>
                              {phase.phase}
                            </h4>
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              phase.status === 'Completed' ? 'bg-green-500/20 text-green-400' :
                              phase.status === 'Current' ? 'bg-electric-blue/20 text-electric-blue' :
                              'bg-slate-600/20 text-gray-400'
                            }`}>
                              {phase.status}
                            </span>
                          </div>
                          <div className="text-2xl font-bold text-white mb-2">{phase.amount}</div>
                          <div className="text-sm text-gray-400">{phase.date}</div>
                          
                          {isCurrent && (
                            <div className="mt-3 text-xs text-electric-blue font-semibold animate-pulse">
                              🎯 Open for Investment Now
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Market Visualization */}
        <div className={`grid lg:grid-cols-2 gap-12 mb-16 transform transition-all duration-1000 delay-800 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <div>
            <div className="cyberpunk-card rounded-3xl p-8 border border-blue-500/30 hover:border-blue-500/50 transition-all duration-300">
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <BarChart3 className="w-6 h-6 text-blue-400" />
                Live Market Analysis
              </h3>
              
              {/* Interactive Chart Visualization */}
              <div className="relative h-64 bg-slate-900/50 rounded-xl p-4 overflow-hidden">
                <div className="absolute inset-0 pointer-events-none">
                  {/* Animated chart lines */}
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute bottom-4 bg-gradient-to-t from-electric-blue to-transparent rounded-t-sm transition-all duration-1000"
                      style={{
                        left: `${20 + i * 15}%`,
                        width: '8px',
                        height: `${40 + Math.sin(Date.now() / 1000 + i) * 20 + (interactiveChart === i ? 30 : 0)}%`,
                        boxShadow: interactiveChart === i ? '0 0 15px #00D4FF' : 'none',
                        filter: interactiveChart === i ? 'drop-shadow(0 0 8px #00D4FF)' : 'none'
                      }}
                    />
                  ))}
                </div>
                
                <div className="relative z-10 h-full flex flex-col justify-between">
                  <div className="text-right">
                    <div className="text-sm text-gray-400">Market Growth</div>
                    <div className="text-xl font-bold text-green-400">↗ {growthRate.toFixed(1)}%</div>
                  </div>
                  
                  <div className="grid grid-cols-5 gap-2 text-center">
                    {['2024', '2025', '2026', '2027', '2028'].map((year, index) => (
                      <div
                        key={year}
                        className={`text-xs transition-all duration-300 ${
                          interactiveChart === index ? 'text-electric-blue font-bold' : 'text-gray-500'
                        }`}
                      >
                        {year}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Key insights */}
              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-gray-300">Market recovery exceeding pre-pandemic levels</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                  <span className="text-gray-300">Tech integration driving premium pricing</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-3 h-3 bg-purple-400 rounded-full animate-pulse"></div>
                  <span className="text-gray-300">Global expansion creating new opportunities</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Competitive Analysis */}
          <div>
            <div className="cyberpunk-card rounded-3xl p-8 border border-orange-500/30 hover:border-orange-500/50 transition-all duration-300">
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <Target className="w-6 h-6 text-orange-400" />
                Competitive Advantage
              </h3>
              
              <div className="space-y-6">
                {[
                  { 
                    metric: 'AI-Powered Personalization', 
                    litlinkx: '95%', 
                    competitors: '32%', 
                    advantage: '+63%',
                    color: 'text-blue-400'
                  },
                  { 
                    metric: 'Real-Time Data Analytics', 
                    litlinkx: '100%', 
                    competitors: '45%', 
                    advantage: '+55%',
                    color: 'text-green-400'
                  },
                  { 
                    metric: 'NFC Integration', 
                    litlinkx: '100%', 
                    competitors: '12%', 
                    advantage: '+88%',
                    color: 'text-purple-400'
                  },
                  { 
                    metric: 'Social Network Effect', 
                    litlinkx: '87%', 
                    competitors: '28%', 
                    advantage: '+59%',
                    color: 'text-pink-400'
                  }
                ].map((item, index) => (
                  <div key={index} className="bg-slate-800/50 rounded-xl p-4">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-white font-semibold text-sm">{item.metric}</span>
                      <span className={`text-lg font-bold ${item.color}`}>{item.advantage}</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-xs text-gray-400 mb-1">LitLinkX</div>
                        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                          <div 
                            className={`h-full bg-gradient-to-r from-electric-blue to-cyan-400 rounded-full transition-all duration-1000`}
                            style={{ width: item.litlinkx }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-400 mb-1">Competitors</div>
                        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gray-500 rounded-full transition-all duration-1000"
                            style={{ width: item.competitors }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Investment Form */}
        <div className={`grid lg:grid-cols-2 gap-12 transform transition-all duration-1000 delay-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          {/* Investment Highlights */}
          <div className="space-y-8">
            <div className="cyberpunk-card rounded-2xl p-6 border border-yellow-500/30 animate-neon-pulse">
              <h3 className="text-xl font-bold text-yellow-400 mb-3 flex items-center gap-2">
                <Award className="w-5 h-5" />
                Why Invest Now
              </h3>
              <div className="space-y-4 text-cyber-light">
                <div className="flex items-start gap-3">
                  <Star className="w-4 h-4 text-yellow-400 mt-1 flex-shrink-0" />
                  <div>
                    <strong className="text-white">First-Mover Advantage:</strong> Enter the nightlife tech space before major competitors
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Star className="w-4 h-4 text-yellow-400 mt-1 flex-shrink-0" />
                  <div>
                    <strong className="text-white">Proven Market:</strong> $468B global industry with consistent 3.2% growth
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Star className="w-4 h-4 text-yellow-400 mt-1 flex-shrink-0" />
                  <div>
                    <strong className="text-white">Technology Moat:</strong> AI + NFC integration creates defensible competitive position
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Star className="w-4 h-4 text-yellow-400 mt-1 flex-shrink-0" />
                  <div>
                    <strong className="text-white">Scalable Model:</strong> Software-driven growth with high margins
                  </div>
                </div>
              </div>
            </div>

            <div className="cyberpunk-card rounded-2xl p-6 border border-green-500/30">
              <h3 className="text-xl font-bold text-green-400 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Investment Tiers
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-slate-800/50 rounded-lg">
                  <span className="text-white font-semibold">Angel ($50K - $250K)</span>
                  <span className="text-green-400">Early Access + Equity</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-800/50 rounded-lg">
                  <span className="text-white font-semibold">Strategic ($250K - $1M)</span>
                  <span className="text-blue-400">Board Advisor + Perks</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-800/50 rounded-lg">
                  <span className="text-white font-semibold">Lead ($1M+)</span>
                  <span className="text-purple-400">Board Seat + Co-creation</span>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Contact Form */}
          <div className="cyberpunk-card rounded-3xl p-8 border border-electric-blue/30 hover:border-electric-blue/50 transition-all duration-300 geometric-accent" style={{ 
            boxShadow: '0 12px 48px rgba(0, 0, 0, 0.5), 0 0 30px rgba(0, 212, 255, 0.2)'
          }}>
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-white mb-4">Join the Revolution</h3>
              <p className="text-lg text-cyber-light">Connect with our investment team and be part of the nightlife transformation.</p>
              
              {/* Live investor interest counter */}
              <div className="mt-6 p-4 bg-gradient-to-r from-green-500/10 to-blue-500/10 rounded-lg border border-green-500/30">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-400 font-semibold text-sm">Live Interest Tracker</span>
                </div>
                <div className="text-2xl font-bold text-white">47 investors</div>
                <div className="text-xs text-gray-400">reviewed our deck this week</div>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="investor-name" className="block text-sm font-medium text-gray-300 mb-2">
                  Your Name or Company Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    id="investor-name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                      errors.name 
                        ? 'border-red-500 focus:ring-red-500' 
                        : 'border-gray-600 focus:ring-electric-blue focus:border-transparent'
                    }`}
                    placeholder="e.g., Sarah Chen or Apex Ventures"
                    required
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                    <span>⚠️</span>
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="investor-email" className="block text-sm font-medium text-gray-300 mb-2">
                  Business Email Address *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="email"
                    id="investor-email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                      errors.email 
                        ? 'border-red-500 focus:ring-red-500' 
                        : 'border-gray-600 focus:ring-electric-blue focus:border-transparent'
                    }`}
                    placeholder="sarah@apexventures.com"
                    required
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                    <span>⚠️</span>
                    Please enter a valid business email address
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="investor-contact" className="block text-sm font-medium text-gray-300 mb-2">
                  Best Phone Number to Reach You *
                </label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="tel"
                    id="investor-contact"
                    name="contact_number"
                    value={formData.contact_number}
                    onChange={handleChange}
                    className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                      errors.contact_number 
                        ? 'border-red-500 focus:ring-red-500' 
                        : 'border-gray-600 focus:ring-electric-blue focus:border-transparent'
                    }`}
                    placeholder="(555) 123-4567 (US format preferred)"
                    required
                  />
                </div>
                {errors.contact_number && (
                  <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                    <span>⚠️</span>
                    Please enter a valid phone number so we can reach you
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="investment-amount" className="block text-sm font-medium text-gray-300 mb-2">
                  Investment Range You're Considering (USD) *
                </label>
                <p className="text-xs text-gray-400 mb-2">💡 Minimum investment: $50,000</p>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">$</span>
                  <input
                    type="number"
                    id="investment-amount"
                    name="investment_amount"
                    value={formData.investment_amount}
                    onChange={handleChange}
                    min="50000"
                    step="10000"
                    className={`w-full pl-12 pr-4 py-3 bg-slate-900 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-300 ${
                      errors.investment_amount 
                        ? 'border-red-500 focus:ring-red-500' 
                        : 'border-gray-600 focus:ring-electric-blue focus:border-transparent'
                    }`}
                    placeholder="250000"
                    required
                  />
                </div>
                {errors.investment_amount && (
                  <p className="mt-1 text-sm text-red-400 flex items-center gap-1">
                    <span>⚠️</span>
                    Please enter an amount of $50,000 or more
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-300 mb-2">
                  Tell Us About Your Investment Focus <span className="text-xs text-gray-500">({formData.message.length}/500 characters)</span>
                </label>
                <p className="text-xs text-gray-400 mb-2">💭 Help us prepare for our conversation</p>
                <div className="relative">
                  <MessageSquare className="absolute left-3 top-4 text-gray-400 w-5 h-5" />
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    maxLength={500}
                    rows={4}
                    className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-all duration-300 resize-none"
                    placeholder="e.g., 'I focus on Series A tech startups and I'm interested in LitLinkX's growth potential in the nightlife space...' (optional but helpful)"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 cyberpunk-btn text-white font-bold text-lg rounded-full hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-magenta-pink/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Sending Your Information...
                  </div>
                ) : (
                  'Connect with Our Investment Team'
                )}
              </button>
            </form>

            {submitStatus === 'success' && submitMessage && (
              <SuccessMessage 
                message="🎉 Thank you! Our investment team will call you within 24 hours to discuss this exciting opportunity."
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
                <span className="block">🔒 Your information is kept strictly confidential</span>
                <span className="block">📞 Our investment team will contact you within 24 hours</span>
                <span className="block text-xs mt-1">Questions? Email us at Admin@litlinkxhub.com</span>
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Market Opportunity Section */}
        <div className={`mt-16 transform transition-all duration-1000 delay-1200 ${isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
          <div className="cyberpunk-card rounded-3xl p-8 border border-magenta-pink/30 hover:border-magenta-pink/50 transition-all duration-300">
            <h3 className="text-3xl font-bold text-white mb-8 text-center">The $153.6B Growth Opportunity</h3>
            
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-400 mb-2">${marketValue.toFixed(1)}B</div>
                <div className="text-sm text-gray-400">Current Market</div>
                <div className="text-xs text-green-400 mt-1">↗ Growing Now</div>
              </div>
              
              <div className="text-center">
                <div className="text-6xl font-bold text-magenta-pink mb-2 animate-pulse" style={{
                  textShadow: '0 0 40px rgba(255, 0, 128, 0.6)'
                }}>
                  {growthRate.toFixed(1)}%
                </div>
                <div className="text-sm text-gray-400">Annual Growth</div>
                <div className="text-xs text-blue-400 mt-1">Compound Interest</div>
              </div>
              
              <div className="text-center">
                <div className="text-4xl font-bold text-green-400 mb-2">${projectedValue.toFixed(1)}B</div>
                <div className="text-sm text-gray-400">2030 Projection</div>
                <div className="text-xs text-yellow-400 mt-1">+$153.6B Growth</div>
              </div>
            </div>
            
            {/* Call to action */}
            <div className="text-center mt-8">
              <p className="text-xl font-bold text-white mb-4">
                Ready to capitalize on this massive opportunity?
              </p>
              <div className="flex items-center justify-center gap-2 text-electric-blue">
                <Zap className="w-5 h-5" />
                <span className="font-semibold">Connect with our team today</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InvestorSection;