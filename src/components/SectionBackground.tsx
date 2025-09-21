import React from 'react';
import { assetPath } from '../utils/assetPath';

interface SectionBackgroundProps {
  src?: string;
  overlay?: string;
  alt?: string;
  fallbackColor?: string;
}

/**
 * Reusable section background component with proper layering
 * Handles background image and overlay with correct z-index stacking
 */
const SectionBackground: React.FC<SectionBackgroundProps> = ({
  src = '/images/llx-section-bg.png',
  overlay = 'bg-gradient-to-b from-black/20 via-black/10 to-black/30',
  alt = 'Section background',
  fallbackColor = '#0a052b'
}) => {
  return (
    <>
      {/* Background Image Layer - Lowest z-index */}
      <div 
        className="absolute inset-0 -z-20 bg-cover bg-center bg-no-repeat transition-opacity duration-500"
        style={{ 
          backgroundImage: `url("${src}")`,
          backgroundColor: fallbackColor,
          backgroundBlendMode: 'normal'
        }}
        role="img"
        aria-label={alt}
        onError={(e) => {
          const target = e.target as HTMLElement;
          target.style.backgroundImage = 'none';
          target.style.backgroundColor = fallbackColor;
          console.warn(`Failed to load background image: ${src}`);
        }}
      />
      
      {/* Overlay Layer - Above background, below content */}
      <div className={`absolute inset-0 -z-10 pointer-events-none ${overlay}`} />
    </>
  );
};

export default SectionBackground;