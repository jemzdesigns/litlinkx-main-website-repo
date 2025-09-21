import React, { useEffect, useState } from 'react';
import { ChevronUp, Zap } from 'lucide-react';

const BackToTopButton = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      
      // Show button after scrolling 800px down the page
      setIsVisible(scrollPosition > 800);
      
      // Debug log
      console.log('Scroll position:', scrollPosition, 'Button visible:', scrollPosition > 800);
    };

    // Check initial position
    handleScroll();
    
    // Add scroll listener
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <button
      className={`back-to-top-button fixed bottom-8 right-8 z-50 group transition-all duration-500 ${
        isVisible 
          ? 'opacity-100 translate-y-0 pointer-events-auto' 
          : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
      onClick={scrollToTop}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-label="Back to top"
      title="Back to top"
    >
      {/* Outer glow ring */}
      <div className={`absolute inset-0 rounded-full transition-all duration-300 ${
        isHovered 
          ? 'bg-gradient-to-r from-electric-blue/20 to-magenta-pink/20 scale-125' 
          : 'bg-gradient-to-r from-electric-blue/10 to-magenta-pink/10 scale-100'
      } blur-xl`} />
      
      {/* Main button container */}
      <div className={`relative w-16 h-16 rounded-full bg-gradient-to-br from-slate-900 to-slate-800 border-2 transition-all duration-300 ${
        isHovered 
          ? 'border-electric-blue/60 scale-110 shadow-[0_0_30px_rgba(0,212,255,0.4)]' 
          : 'border-electric-blue/30 scale-100 shadow-[0_0_20px_rgba(0,212,255,0.2)]'
      } backdrop-blur-sm`}>
        
        {/* Inner glow effect */}
        <div className={`absolute inset-2 rounded-full bg-gradient-to-br from-electric-blue/10 to-magenta-pink/10 transition-opacity duration-300 ${
          isHovered ? 'opacity-100' : 'opacity-60'
        }`} />
        
        {/* Icon container */}
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Primary arrow */}
          <ChevronUp className={`w-8 h-8 transition-all duration-300 ${
            isHovered 
              ? 'text-electric-blue scale-110 drop-shadow-[0_0_8px_rgba(0,212,255,0.8)]' 
              : 'text-electric-blue/80 scale-100 drop-shadow-[0_0_4px_rgba(0,212,255,0.6)]'
          }`} />
          
          {/* Secondary smaller arrow with offset animation */}
          <ChevronUp className={`absolute w-5 h-5 transition-all duration-500 ${
            isHovered 
              ? 'text-magenta-pink/80 -translate-y-2 opacity-100 drop-shadow-[0_0_6px_rgba(255,0,128,0.6)]' 
              : 'text-magenta-pink/40 -translate-y-1 opacity-60'
          }`} />
        </div>
        
        {/* Animated accent lines */}
        <div className={`absolute top-2 left-1/2 transform -translate-x-1/2 transition-all duration-300 ${
          isHovered ? 'opacity-100 scale-100' : 'opacity-40 scale-75'
        }`}>
          <div className="w-8 h-0.5 bg-gradient-to-r from-transparent via-electric-blue to-transparent rounded-full" />
        </div>
        
        <div className={`absolute bottom-2 left-1/2 transform -translate-x-1/2 transition-all duration-300 delay-75 ${
          isHovered ? 'opacity-100 scale-100' : 'opacity-40 scale-75'
        }`}>
          <div className="w-6 h-0.5 bg-gradient-to-r from-transparent via-magenta-pink to-transparent rounded-full" />
        </div>
        
        {/* Corner accent dots */}
        <div className={`absolute top-1 right-1 w-1 h-1 bg-electric-blue rounded-full transition-all duration-300 ${
          isHovered ? 'opacity-100 scale-125' : 'opacity-60 scale-100'
        }`} />
        <div className={`absolute bottom-1 left-1 w-1 h-1 bg-magenta-pink rounded-full transition-all duration-300 ${
          isHovered ? 'opacity-100 scale-125' : 'opacity-60 scale-100'
        }`} />
      </div>
      
      {/* Pulse animation ring */}
      <div className={`absolute inset-0 rounded-full border-2 border-electric-blue/20 transition-all duration-1000 ${
        isVisible ? 'animate-ping' : ''
      }`} style={{ animationDuration: '3s' }} />
      
      {/* Hover text indicator */}
      <div className={`absolute -top-12 left-1/2 transform -translate-x-1/2 px-3 py-1 bg-slate-900/90 backdrop-blur-sm border border-electric-blue/30 rounded-lg text-xs text-white transition-all duration-300 ${
        isHovered 
          ? 'opacity-100 translate-y-0' 
          : 'opacity-0 translate-y-2 pointer-events-none'
      }`}>
        <span className="text-electric-blue">↑</span> Back to Top
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-2 h-2 bg-slate-900 border-r border-b border-electric-blue/30 rotate-45 -mt-1" />
      </div>
    </button>
  );
};

export default BackToTopButton;