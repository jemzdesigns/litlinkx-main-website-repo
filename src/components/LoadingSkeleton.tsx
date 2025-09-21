import React from 'react';

interface LoadingSkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  rounded?: boolean;
  variant?: 'card' | 'text' | 'circular' | 'rectangular';
}

const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  className = '',
  width = '100%',
  height = '20px',
  rounded = false,
  variant = 'rectangular'
}) => {
  const baseClasses = "loading-skeleton animate-pulse";
  
  const variantClasses = {
    card: "rounded-xl",
    text: "rounded-sm",
    circular: "rounded-full",
    rectangular: rounded ? "rounded-lg" : ""
  };

  const style: React.CSSProperties = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
    background: 'linear-gradient(90deg, #1a1a2e 25%, #2a2a3e 50%, #1a1a2e 75%)',
    backgroundSize: '200% 100%',
    animation: 'loading-shimmer 1.5s infinite'
  };

  return (
    <div 
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      style={style}
      role="status"
      aria-label="Loading..."
    />
  );
};

// Predefined skeleton components for common use cases
export const CardSkeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`space-y-4 p-6 ${className}`}>
    <LoadingSkeleton variant="rectangular" height="20px" width="60%" />
    <LoadingSkeleton variant="rectangular" height="16px" width="80%" />
    <LoadingSkeleton variant="rectangular" height="16px" width="40%" />
  </div>
);

export const TextSkeleton: React.FC<{ lines?: number; className?: string }> = ({ 
  lines = 3, 
  className = '' 
}) => (
  <div className={`space-y-2 ${className}`}>
    {Array.from({ length: lines }).map((_, i) => (
      <LoadingSkeleton 
        key={i}
        variant="text" 
        height="16px" 
        width={i === lines - 1 ? '60%' : '100%'} 
      />
    ))}
  </div>
);

export const ButtonSkeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <LoadingSkeleton 
    variant="rectangular" 
    height="44px" 
    width="120px" 
    rounded={true}
    className={className}
  />
);

export default LoadingSkeleton;