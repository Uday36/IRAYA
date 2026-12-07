import React from 'react';
import { cn } from '@/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'accent' | 'dark' | 'outline' | 'success' | 'error';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  className,
}) => {
  const variants = {
    default: 'bg-[#EEEAE3] text-[#252525]',
    accent: 'bg-[#A88B70] text-white',
    dark: 'bg-[#242321] text-[#F7F5F0]',
    outline: 'border border-[#DEDAD2] text-[#77736D]',
    success: 'bg-[#27AE60]/10 text-[#27AE60]',
    error: 'bg-[#C0392B]/10 text-[#C0392B]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 text-[10px] font-medium tracking-wider uppercase',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
};
