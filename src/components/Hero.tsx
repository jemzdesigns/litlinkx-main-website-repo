import React, { useEffect, useState, useRef } from 'react';
import { ChevronDown, QrCode } from 'lucide-react';
import { RotateCcw } from 'lucide-react';

// Optimized smooth loading hero component
const Hero = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [text, setText] = useState('');
  const [showButtons, setShowButtons] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [placement, setPlacement] = useState({ x: 50, y: 50 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [needsBackdrop, setNeedsBackdrop] = useState(false);
  const [useGlassPanel, setUseGlassPanel] = useState(false);
  
  // Mobile orientation state
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [showOrientationMessage, setShowOrientationMessage] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  
  const heroRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  
  const fullText = "Discover the hottest events. Link up in real-time. Earn rewards while you vibe.";

  // Preload hero image immediately
  useEffect(() => {
    const preloadImage = new Image();
    preloadImage.onload = () => {
      setImageLoaded(true);
    };
    preloadImage.onerror = () => {
      setImageError(true);
      setImageLoaded(true); // Still show content even if image fails
    };
    preloadImage.src = '/neon-nights-at-litlinkx-club.png';
  }, []);
  
  // Mobile detection and orientation handling
  useEffect(() => {
    const checkMobileAndOrientation = () => {
      const userAgent = navigator.userAgent.toLowerCase();
      const isMobileDevice = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      setIsMobile(isMobileDevice || viewportWidth <= 768);
      
      if (isMobileDevice || viewportWidth <= 768) {
        // Determine orientation
        const isLandscape = viewportWidth > viewportHeight;
        const newOrientation = isLandscape ? 'landscape' : 'portrait';
        setOrientation(newOrientation);
        
        // Show orientation message for landscape on small screens
        if (isLandscape && viewportWidth <= 768 && viewportHeight <= 500) {
          setShowOrientationMessage(true);
        } else {
          setShowOrientationMessage(false);
        }
      } else {
        setShowOrientationMessage(false);
      }
    };
    
    // Check on mount
    checkMobileAndOrientation();
    
    // Listen for orientation changes
    window.addEventListener('resize', checkMobileAndOrientation);
    window.addEventListener('orientationchange', () => {
      // Small delay to allow orientation change to complete
      setTimeout(checkMobileAndOrientation, 100);
    });
    
    return () => {
      window.removeEventListener('resize', checkMobileAndOrientation);
      window.removeEventListener('orientationchange', checkMobileAndOrientation);
    };
  }, []);
  
  // Smart placement algorithm
  const analyzeImagePlacement = () => {
    if (!imageRef.current || !heroRef.current) return;
    
    // Use requestAnimationFrame for non-blocking analysis
    requestAnimationFrame(() => {
      performImageAnalysis();
    });
  };
  
  const performImageAnalysis = () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const img = imageRef.current;
    if (!img) return;
    
    // Further reduce canvas size for better performance
    canvas.width = 200;
    canvas.height = 150;
    
    try {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      
      // Simplified grid analysis - 3x2 grid for better performance
      const gridWidth = canvas.width / 3;
      const gridHeight = canvas.height / 2;
      const regions = [];
      
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 3; col++) {
          const x = col * gridWidth;
          const y = row * gridHeight;
          
          // Simplified brightness calculation
          let totalBrightness = 0;
          let pixelCount = 0;
          
          // Sample fewer pixels for performance
          for (let py = y; py < y + gridHeight; py += 8) {
            for (let px = x; px < x + gridWidth; px += 8) {
              const idx = (Math.floor(py) * canvas.width + Math.floor(px)) * 4;
              const brightness = (imageData.data[idx] + imageData.data[idx + 1] + imageData.data[idx + 2]) / 3;
              totalBrightness += brightness;
              pixelCount++;
            }
          }
          
          const avgBrightness = totalBrightness / pixelCount;
          
          regions.push({
            x: (col + 0.5) * 33.33, // Convert to percentage
            y: (row + 0.5) * 50,
            brightness: avgBrightness,
            score: avgBrightness < 100 ? avgBrightness : avgBrightness * 1.5 // Prefer darker areas
          });
        }
      }
      
      // Find best placement (darkest appropriate region)
      const suitableRegions = regions.filter(r => r.brightness < 150);
      
      if (suitableRegions.length > 0) {
        const best = suitableRegions.reduce((a, b) => a.score < b.score ? a : b);
        setPlacement({ x: best.x, y: best.y });
        setNeedsBackdrop(best.brightness > 80);
        setUseGlassPanel(false);
      } else {
        // Safe fallback
        setPlacement({ x: 50, y: 65 });
        setNeedsBackdrop(true);
        setUseGlassPanel(true);
      }
    } catch (error) {
      console.warn('Image analysis failed, using fallback positioning');
      setPlacement({ x: 50, y: 65 });
      setNeedsBackdrop(true);
      setUseGlassPanel(false);
    }
  };
  
  // Typewriter effect
  useEffect(() => {
    setIsVisible(true);
    
    // Optimize typewriter effect
    const startDelay = setTimeout(() => {
      let index = 0;
      const timer = setInterval(() => {
        setText(fullText.slice(0, index));
        index++;
        if (index > fullText.length) {
          clearInterval(timer);
          setTimeout(() => setShowButtons(true), 300);
        }
      }, 30); // Slightly faster for better UX
      
      return () => clearInterval(timer);
    }, 500);
    
    return () => clearTimeout(startDelay);
  }, []);
  
  // Optimized image loading
  useEffect(() => {
    // Only run analysis after image is loaded
    if (imageLoaded && !imageError && imageRef.current) {
      // Use requestIdleCallback for non-blocking analysis
      if ('requestIdleCallback' in window) {
        requestIdleCallback(() => analyzeImagePlacement());
      } else {
        setTimeout(() => analyzeImagePlacement(), 100);
      }
    }
  }, [imageLoaded, imageError]);
  
  // Drag functionality
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!contentRef.current) return;
    setIsDragging(true);
    const rect = contentRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };
  
  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || !heroRef.current) return;
    
    const heroRect = heroRef.current.getBoundingClientRect();
    const newX = ((e.clientX - dragOffset.x - heroRect.left) / heroRect.width) * 100;
    const newY = ((e.clientY - dragOffset.y - heroRect.top) / heroRect.height) * 100;
    
    setPlacement({
      x: Math.max(10, Math.min(90, newX)),
      y: Math.max(10, Math.min(90, newY))
    });
  };
  
  const handleMouseUp = () => {
    setIsDragging(false);
  };
  
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset]);
  
  const preferReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <>
      {/* Orientation Message Overlay for Mobile Landscape */}
      {showOrientationMessage && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center">
          <div className="text-center p-6 max-w-sm mx-4">
            <RotateCcw className="w-16 h-16 text-electric-blue mx-auto mb-4 animate-pulse" />
            <h2 className="text-xl font-bold text-white mb-4">Better Experience Awaits</h2>
            <p className="text-gray-300 mb-6 leading-relaxed">
              For the best LitLinkX experience, please rotate your device to portrait mode.
            </p>
            <button
              onClick={() => setShowOrientationMessage(false)}
              className="px-6 py-3 bg-electric-blue text-black font-semibold rounded-lg hover:bg-electric-blue/90 transition-colors"
            >
              Continue Anyway
            </button>
          </div>
        </div>
      )}
      
    <section
      ref={heroRef}
      className={`hero-section section-fade-out dark-tint-overlay mobile-hero-optimized relative overflow-hidden flex items-center justify-center transition-opacity duration-500 section-separator ${
        imageLoaded ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        // Enhanced mobile-first background handling
        backgroundImage: imageLoaded && !imageError ? 'url(/neon-nights-at-litlinkx-club.png)' : 'none',
        backgroundColor: '#0a052b',
        backgroundSize: isMobile ? 'cover' : 'cover',
        backgroundPosition: isMobile ? 'center 30%' : 'center center', // Better mobile positioning
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'scroll',
        // Dynamic viewport handling for mobile
        minHeight: isMobile ? '100vh' : '100vh',
        height: isMobile && orientation === 'landscape' ? '100vh' : 'auto',
        width: '100%',
        willChange: imageLoaded ? 'auto' : 'opacity'
      }}
    >
      {/* Loading skeleton while image loads */}
      {!imageLoaded && (
        <div className="absolute inset-0 loading-skeleton" />
      )}
      
      {/* Hidden image for analysis */}
      <img 
        ref={imageRef}
        className="hidden"
        crossOrigin="anonymous"
        alt=""
        role="presentation"
      />
      
      {/* Dark overlay for better contrast */}
      <div className={`absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40 transition-opacity duration-300 ${
        imageLoaded ? 'opacity-100' : 'opacity-60'
      }`} />

      {/* Animated Background Elements */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {!preferReducedMotion && [...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full animate-twinkle opacity-60"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${Math.random() * 2 + 1}px`,
              height: `${Math.random() * 2 + 1}px`,
              backgroundColor: Math.random() > 0.5 ? '#00D4FF' : '#FF0080',
              boxShadow: `0 0 4px ${Math.random() > 0.5 ? '#00D4FF' : '#FF0080'}`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${Math.random() * 2 + 2}s`
            }}
          />
        ))}
      </div>

      {/* Smart Positioned Content */}
      <div 
        ref={contentRef}
        className={`smart-content absolute z-50 text-center cursor-pointer group hover-expand-card ${
          isDragging ? 'dragging' : ''
        } top-4 right-4 md:top-4 md:right-4 sm:top-2 sm:right-2 xs:top-1 xs:right-1`}
        style={{
          transform: 'translate(0, 0)',
          maxWidth: 'calc(100vw - 2rem)', // Prevent overflow on mobile
          maxHeight: 'calc(100vh - 2rem)', // Prevent vertical overflow
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
        }}
        onMouseDown={handleMouseDown}
        role="region"
        aria-label="LitLinkX hero content - hover to expand"
      >
        {/* Minimized State Indicator */}
        <div className="minimized-indicator group-hover:opacity-0 transition-opacity duration-400">
          <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-white/10 backdrop-blur-md rounded-full border border-white/20 flex items-center justify-center mb-1 sm:mb-2">
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-electric-blue rounded-full animate-pulse"></div>
          </div>
        </div>
        
        {/* Expanded Content */}
        <div className="expanded-content opacity-0 group-hover:opacity-100 transition-all duration-400 delay-100 transform translate-y-2 sm:translate-y-4 group-hover:translate-y-0">
          {/* Clean Glass Container */}
          <div className="clean-glass-card p-3 sm:p-4 md:p-6 max-w-xs sm:max-w-sm">
            {/* Animated Intro Text */}
            <div className={`
              intro-text mb-3 sm:mb-4 md:mb-6 transform transition-all duration-1000
              ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}
            `}>
              <h1 id="hero-heading" className="text-xs sm:text-sm font-medium leading-relaxed text-white/90" aria-describedby="hero-description">
                {text}
                {!preferReducedMotion && (
                  <span className="typewriter-cursor">|</span>
                )}
              </h1>
              <div id="hero-description" className="sr-only">
                LitLinkX - The future of nightlife networking and event discovery
              </div>
            </div>
            
            {/* Clean Action Buttons */}
            <div className={`
              button-group flex flex-col gap-2 sm:gap-3
              transform transition-all duration-500
              ${showButtons ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}
            `}>
              <button 
                className="clean-btn-primary group/btn relative px-3 py-2 sm:px-4 sm:py-2.5 md:px-5 md:py-2.5 text-xs sm:text-sm font-medium rounded-lg overflow-hidden transition-all duration-300 hover:scale-105 focus:scale-105 focus:outline-none focus:ring-2 focus:ring-white/30"
                aria-label="Join the LitLinkX waitlist"
              >
                <span className="relative z-10 whitespace-nowrap">Join Waitlist</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Scroll Indicator */}
      <div className="absolute bottom-4 sm:bottom-6 md:bottom-8 left-1/2 transform -translate-x-1/2 z-10" aria-hidden="true">
        <ChevronDown className={`
          text-electric-blue w-5 h-5 sm:w-6 sm:h-6 transition-all duration-300
          ${!preferReducedMotion ? 'animate-bounce' : ''}
        `} style={{ filter: 'drop-shadow(0 0 8px #00D4FF)' }} />
      </div>
    </section>
    </>
  );
};

export default Hero;