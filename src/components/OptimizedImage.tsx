import React, { useState, useRef, useEffect } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  onLoad?: () => void;
  onError?: () => void;
  priority?: boolean; // For hero/above-fold images
  blur?: boolean; // Enable blur-up effect
}

const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  className = '',
  style = {},
  onLoad,
  onError,
  priority = false,
  blur = true
}) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [inView, setInView] = useState(priority); // Load immediately if priority
  const imgRef = useRef<HTMLImageElement>(null);

  // Intersection Observer for lazy loading (unless priority)
  useEffect(() => {
    if (priority) return; // Skip for priority images

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '50px' }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, [priority]);

  // Preload priority images
  useEffect(() => {
    if (priority && !loaded) {
      const preloadImg = new Image();
      preloadImg.onload = () => {
        setLoaded(true);
        onLoad?.();
      };
      preloadImg.onerror = () => {
        setError(true);
        onError?.();
      };
      preloadImg.src = src;
    }
  }, [src, priority, loaded, onLoad, onError]);

  const handleLoad = () => {
    if (!priority) {
      setLoaded(true);
      onLoad?.();
    }
  };

  const handleError = () => {
    setError(true);
    onError?.();
  };

  // Generate low-quality placeholder
  const placeholder = `data:image/svg+xml;base64,${btoa(`
    <svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#1a1a2e"/>
      <rect width="100%" height="100%" fill="url(#shimmer)"/>
      <defs>
        <linearGradient id="shimmer" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#1a1a2e"/>
          <stop offset="50%" stop-color="#2a2a3e"/>
          <stop offset="100%" stop-color="#1a1a2e"/>
          <animateTransform attributeName="gradientTransform" attributeType="XML" 
            type="translate" values="-100 0;100 0;-100 0" dur="1.5s" repeatCount="indefinite"/>
        </linearGradient>
      </defs>
    </svg>
  `)}`;

  return (
    <div className="relative overflow-hidden" style={style}>
      {/* Placeholder/Loading state */}
      {!loaded && !error && (
        <div 
          className={`absolute inset-0 ${blur ? 'backdrop-blur-sm' : ''} transition-opacity duration-300`}
          style={{
            backgroundImage: `url(${placeholder})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />
      )}

      {/* Actual image */}
      <img
        ref={imgRef}
        src={inView ? src : placeholder}
        alt={alt}
        className={`${className} transition-all duration-500 ${
          loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
        } ${error ? 'hidden' : ''}`}
        style={{
          willChange: loaded ? 'auto' : 'opacity, transform',
          transform: loaded ? 'scale(1)' : 'scale(1.05)',
          filter: loaded ? 'none' : blur ? 'blur(2px)' : 'none'
        }}
        onLoad={handleLoad}
        onError={handleError}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
      />

      {/* Error fallback */}
      {error && (
        <div className={`${className} flex items-center justify-center bg-slate-800 text-slate-400`}>
          <span className="text-sm">Image failed to load</span>
        </div>
      )}
    </div>
  );
};

export default OptimizedImage;