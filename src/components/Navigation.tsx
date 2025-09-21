import React, { useEffect, useState } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [isScrolled, setIsScrolled] = useState(false);

  // Navigation items with their corresponding section IDs and display names
  const navItems = [
    { id: 'qr-section', label: 'QR Check-ins', icon: '🎟️' },
    { id: 'litpoints-section', label: 'LitPoints', icon: '💰' },
    { id: 'nfc-section', label: 'LitBands', icon: '💫' },
    { id: 'ai-section', label: 'AI Engine', icon: '🤖' },
    { id: 'heatmap-section', label: 'Heatmaps', icon: '🌆' },
    { id: 'subscription', label: 'Subscription', icon: '👑' },
    { id: 'ambassador-section', label: 'Ambassadors', icon: '🎤' },
    { id: 'contact-section', label: 'Contact', icon: '📞' },
    { id: 'venue-section', label: 'Venues', icon: '🔐' },
    { id: 'investor-section', label: 'Investors', icon: '💼' }
  ];

  // Handle scroll effects and active section detection
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 50;
      setIsScrolled(scrolled);

      // Find the currently active section based on scroll position
      const sections = navItems.map(item => document.getElementById(item.id)).filter(Boolean);
      let currentSection = 'hero';

      sections.forEach((section) => {
        if (section) {
          const rect = section.getBoundingClientRect();
          const threshold = window.innerHeight * 0.3; // 30% of viewport height
          
          if (rect.top <= threshold && rect.bottom >= threshold) {
            currentSection = section.id;
          }
        }
      });

      setActiveSection(currentSection);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Call once on mount

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Smooth scroll to section
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      // Calculate position so section title appears at the very top of viewport
      const rect = element.getBoundingClientRect();
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const elementTop = rect.top + scrollTop;
      const navHeight = 80; // Height of navigation bar
      
      window.scrollTo({
        top: elementTop - navHeight,
        behavior: 'smooth'
      });
    }
    setIsOpen(false); // Close mobile menu after clicking
  };

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isOpen && !(event.target as Element).closest('.navigation-container')) {
        setIsOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isOpen]);

  return (
    <nav 
      className={`navigation-container fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled 
          ? 'bg-black/90 backdrop-blur-xl border-b border-electric-blue/20 shadow-[0_8px_32px_rgba(0,0,0,0.4)]' 
          : 'bg-transparent'
      }`}
      role="navigation" 
      aria-label="Primary site navigation"
    >
      <div className="section-container">
        <div className="flex items-center justify-between h-20">
          {/* Logo/Brand */}
          <div 
            className="flex items-center cursor-pointer group"
            onClick={() => scrollToSection('hero')}
            role="button"
            tabIndex={0}
            aria-label="Go to homepage"
            onKeyDown={(e) => e.key === 'Enter' && scrollToSection('hero')}
          >
            <div className="text-2xl font-bold bg-gradient-to-r from-electric-blue to-magenta-pink bg-clip-text text-transparent group-hover:scale-105 transition-transform duration-300">
              LitLinkX
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`nav-link relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  activeSection === item.id
                    ? 'text-electric-blue bg-electric-blue/10 shadow-[0_0_20px_rgba(0,212,255,0.3)]'
                    : 'text-white/80 hover:text-white hover:bg-white/5'
                } hover:scale-105 active:scale-95`}
                aria-current={activeSection === item.id ? 'page' : undefined}
              >
                <span className="mr-2">{item.icon}</span>
                {item.label}
                
                {/* Active indicator */}
                {activeSection === item.id && (
                  <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-8 h-0.5 bg-electric-blue rounded-full shadow-[0_0_10px_rgba(0,212,255,0.8)]" />
                )}

                {/* Hover glow effect */}
                <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-electric-blue/0 via-electric-blue/5 to-magenta-pink/0 opacity-0 hover:opacity-100 transition-opacity duration-300" />
              </button>
            ))}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-all duration-300 hover:scale-105 active:scale-95"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label="Toggle navigation menu"
          >
            <div className="relative w-6 h-6">
              <Menu className={`absolute inset-0 transition-all duration-300 ${isOpen ? 'opacity-0 rotate-90' : 'opacity-100 rotate-0'}`} />
              <X className={`absolute inset-0 transition-all duration-300 ${isOpen ? 'opacity-100 rotate-0' : 'opacity-0 -rotate-90'}`} />
            </div>
          </button>
        </div>

        {/* Mobile Navigation Menu */}
        <div 
          id="mobile-menu"
          className={`lg:hidden transition-all duration-500 ease-in-out overflow-hidden ${
            isOpen 
              ? 'max-h-screen opacity-100 pb-6' 
              : 'max-h-0 opacity-0 pb-0'
          }`}
        >
          <div className="pt-4 border-t border-white/10">
            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item, index) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`mobile-nav-link relative p-4 rounded-xl text-left transition-all duration-300 ${
                    activeSection === item.id
                      ? 'bg-electric-blue/15 border-electric-blue/30 text-electric-blue shadow-[0_0_20px_rgba(0,212,255,0.2)]'
                      : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10 hover:border-white/20'
                  } border hover:scale-102 active:scale-98`}
                  style={{
                    animationDelay: `${index * 50}ms`,
                    animation: isOpen ? 'slideInUp 0.4s ease-out forwards' : 'none'
                  }}
                  aria-current={activeSection === item.id ? 'page' : undefined}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-xl">{item.icon}</span>
                    <div>
                      <div className="font-medium">{item.label}</div>
                      {activeSection === item.id && (
                        <div className="text-xs text-electric-blue/80 mt-1">Active Section</div>
                      )}
                    </div>
                  </div>

                  {/* Active indicator for mobile */}
                  {activeSection === item.id && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 w-2 h-2 bg-electric-blue rounded-full shadow-[0_0_10px_rgba(0,212,255,0.8)]" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Background blur overlay for mobile menu */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm -z-10"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}
    </nav>
  );
};

export default Navigation;