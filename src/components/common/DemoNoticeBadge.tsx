import React from 'react';
import { Info } from 'lucide-react';

interface DemoNoticeBadgeProps {
  size?: 'sm' | 'md';
  variant?: 'subtle' | 'pill' | 'banner';
  className?: string;
}

export const DemoNoticeBadge: React.FC<DemoNoticeBadgeProps> = ({
  size = 'sm',
  variant = 'pill',
  className = ''
}) => {
  if (variant === 'banner') {
    return (
      <div className={`flex items-start gap-2.5 px-3 py-2 bg-amber-50/90 border border-amber-200/80 rounded-xl text-amber-900 text-xs ${className}`}>
        <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold">Demo Vendor — Sample Data:</span>{' '}
          <span className="text-amber-800">This profile is simulated for MVP development and testing. Phone numbers and ratings are placeholders.</span>
        </div>
      </div>
    );
  }

  const isSmall = size === 'sm';

  return (
    <span
      title="Sample data for MVP demonstration only"
      className={`inline-flex items-center gap-1 font-medium tracking-wide rounded-full border shadow-sm ${
        isSmall ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1'
      } ${
        variant === 'subtle'
          ? 'bg-plum-50/90 border-plum-200 text-plum-900'
          : 'bg-amber-500/10 border-amber-300 text-amber-900 backdrop-blur-sm'
      } ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
      <span>Demo Vendor — Sample Data</span>
    </span>
  );
};
