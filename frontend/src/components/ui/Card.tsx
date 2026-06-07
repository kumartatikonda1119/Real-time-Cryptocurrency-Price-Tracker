import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className, hover = true, glow = false, onClick }) => {
  return (
    <motion.div
      whileHover={hover ? { y: -2, transition: { duration: 0.2 } } : undefined}
      onClick={onClick}
      className={cn(
        'glass-card rounded-2xl p-6 transition-all duration-300',
        hover && 'cursor-pointer',
        glow && 'hover:glow-primary',
        className
      )}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </motion.div>
  );
};

export const StatCard: React.FC<{
  title: string;
  value: string;
  change?: string;
  changePositive?: boolean;
  icon?: React.ReactNode;
  className?: string;
}> = ({ title, value, change, changePositive, icon, className }) => (
  <Card className={cn('relative overflow-hidden', className)}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-muted mb-1">{title}</p>
        <p className="text-2xl font-bold tracking-tight">{value}</p>
        {change && (
          <p className={cn(
            'text-sm mt-1 font-medium',
            changePositive ? 'text-success' : 'text-danger'
          )}>
            {change}
          </p>
        )}
      </div>
      {icon && (
        <div className="p-3 rounded-xl bg-primary/10 text-primary">
          {icon}
        </div>
      )}
    </div>
    {/* Decorative gradient */}
    <div className="absolute -bottom-8 -right-8 w-24 h-24 rounded-full bg-primary/5 blur-2xl" />
  </Card>
);
