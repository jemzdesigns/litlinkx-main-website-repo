import React from 'react';
import { Loader2 } from 'lucide-react';

export interface CyberpunkButtonProps {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  glowColor?: 'blue' | 'pink' | 'purple' | 'orange';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
  className?: string;
}

const CyberpunkButton: React.FC<CyberpunkButtonProps> = ({
  variant = 'primary',
  size = 'md',
  glowColor = 'blue',
  disabled = false,
  loading = false,
  fullWidth = false,
  children,
  onClick,
  type = 'button',
  ariaLabel,
  className = '',
}) => {
  // Build CSS classes
  const baseClasses = 'cyberpunk-button relative font-semibold rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black uppercase tracking-wide';
  
  const variantClasses = {
    primary: 'bg-gradient-to-r text-white border-2 border-transparent hover:scale-105 active:scale-95',
    secondary: 'bg-white/10 text-white border-2 border-white/20 hover:bg-white/20 hover:border-white/40 hover:scale-102 active:scale-98',
    outline: 'bg-transparent text-white border-2 hover:bg-white/5 hover:scale-102 active:scale-98'
  };

  const sizeClasses = {
    sm: 'px-3 py-2 text-sm min-h-[36px]',
    md: 'px-6 py-3 text-base min-h-[44px]',
    lg: 'px-8 py-4 text-lg min-h-[52px]'
  };

  const glowClasses = {
    blue: 'cyberpunk-button--glow-blue',
    pink: 'cyberpunk-button--glow-pink', 
    purple: 'cyberpunk-button--glow-purple',
    orange: 'cyberpunk-button--glow-orange'
  };

  const disabledClasses = disabled || loading 
    ? 'opacity-50 cursor-not-allowed hover:scale-100 active:scale-100' 
    : '';

  const fullWidthClasses = fullWidth ? 'w-full' : '';

  const combinedClasses = [
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    glowClasses[glowColor],
    disabledClasses,
    fullWidthClasses,
    className
  ].filter(Boolean).join(' ');

  // Handle click with disabled/loading state
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      type={type}
      className={combinedClasses}
      onClick={handleClick}
      disabled={disabled || loading}
      aria-label={ariaLabel}
      aria-disabled={disabled || loading}
      aria-describedby={loading ? 'cyberpunk-button-loading' : undefined}
    >
      {loading && (
        <>
          <span id="cyberpunk-button-loading" className="sr-only">
            Loading, please wait
          </span>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
        </>
      )}
      
      <span className="relative z-10">
        {children}
      </span>

      {/* Glow effect overlay */}
      <div 
        className="absolute inset-0 rounded-lg opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          boxShadow: `0 0 20px var(--cyberpunk-glow-color, #00D4FF)`,
        }}
        aria-hidden="true"
      />
    </button>
  );
};

export default React.memo(CyberpunkButton);