import React from 'react';
import { cn } from '@/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  className,
}) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div
      role="status"
      aria-label="Loading"
      className={cn(
        'border-2 border-[#DEDAD2] border-t-[#A88B70] rounded-full animate-spin',
        sizes[size],
        className
      )}
    />
  );
};

export const PageLoader: React.FC = () => (
  <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <LoadingSpinner size="lg" />
      <p className="text-xs text-[#77736D] tracking-widest uppercase">Loading</p>
    </div>
  </div>
);
