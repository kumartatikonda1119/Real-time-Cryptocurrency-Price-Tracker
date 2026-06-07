import React from 'react';
import { cn } from '@/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'danger' | 'warning' | 'info' | 'default';
  className?: string;
  pulse?: boolean;
}

const variantStyles: Record<string, string> = {
  success: 'bg-success/15 text-success border-success/20',
  danger: 'bg-danger/15 text-danger border-danger/20',
  warning: 'bg-warning/15 text-warning border-warning/20',
  info: 'bg-secondary/15 text-secondary border-secondary/20',
  default: 'bg-white/5 text-muted border-white/10',
};

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className, pulse }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border',
      variantStyles[variant],
      className
    )}
  >
    {pulse && (
      <span className="relative flex h-2 w-2">
        <span className={cn(
          'animate-ping absolute inline-flex h-full w-full rounded-full opacity-75',
          variant === 'success' ? 'bg-success' : variant === 'danger' ? 'bg-danger' : 'bg-primary'
        )} />
        <span className={cn(
          'relative inline-flex rounded-full h-2 w-2',
          variant === 'success' ? 'bg-success' : variant === 'danger' ? 'bg-danger' : 'bg-primary'
        )} />
      </span>
    )}
    {children}
  </span>
);
