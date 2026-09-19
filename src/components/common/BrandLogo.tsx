import React from 'react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  linkToHome?: boolean;
  className?: string;
  theme?: 'light' | 'dark';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showTagline = false,
  linkToHome = true,
  className = '',
  theme = 'light'
}) => {
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-11 w-11',
    lg: 'h-16 w-16'
  };

  const titleSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl'
  };

  const content = (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Official Haventra Logo Image */}
      <div className={`relative overflow-hidden rounded-xl shadow-subtle flex-shrink-0 bg-white border border-plum-100 ${sizeClasses[size]}`}>
        <img
          src="/haventra-logo.jpg"
          alt="HAVENTRA Wedding Planner Logo"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex flex-col justify-center">
        <div className="flex items-center gap-1.5 leading-none">
          <span className={`font-display font-extrabold tracking-wider ${titleSizes[size]} ${
            theme === 'dark' ? 'text-white' : 'text-plum-950'
          }`}>
            HAVENTRA
          </span>
        </div>

        {showTagline ? (
          <span className={`text-[10px] uppercase font-semibold tracking-widest mt-0.5 ${
            theme === 'dark' ? 'text-plum-200' : 'text-plum-700'
          }`}>
            Wedding Planner
          </span>
        ) : (
          <span className={`text-[10px] font-medium tracking-tight ${
            theme === 'dark' ? 'text-plum-300/80' : 'text-slate-500'
          }`}>
            Wedding Planner
          </span>
        )}
      </div>
    </div>
  );

  if (linkToHome) {
    return (
      <Link to="/" className="inline-block transition-transform active:scale-95" aria-label="Haventra Home">
        {content}
      </Link>
    );
  }

  return content;
};
