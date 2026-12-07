import React from 'react';
import { cn } from '@/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  hint,
  className,
  id,
  ...props
}) => {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium tracking-wider uppercase text-[#77736D] mb-1.5"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          'w-full px-4 py-3 bg-white border text-sm text-[#252525] placeholder-[#A09A93]',
          'focus:outline-none focus:ring-1 focus:ring-[#A88B70] focus:border-[#A88B70]',
          'transition-colors duration-150',
          error ? 'border-[#C0392B]' : 'border-[#DEDAD2]',
          className
        )}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-[#C0392B]">{error}</p>}
      {hint && !error && <p className="mt-1 text-xs text-[#77736D]">{hint}</p>}
    </div>
  );
};
