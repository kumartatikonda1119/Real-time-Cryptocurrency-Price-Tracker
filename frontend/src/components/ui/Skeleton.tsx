import React from 'react';
import { cn } from '@/utils';

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div
    className={cn(
      'animate-shimmer rounded-lg bg-card',
      className
    )}
    role="status"
    aria-label="Loading"
  />
);

export const CoinCardSkeleton: React.FC = () => (
  <div className="glass-card rounded-2xl p-6 space-y-4">
    <div className="flex items-center gap-3">
      <Skeleton className="w-10 h-10 rounded-full" />
      <div className="space-y-2">
        <Skeleton className="w-24 h-4" />
        <Skeleton className="w-16 h-3" />
      </div>
    </div>
    <Skeleton className="w-full h-16" />
    <div className="flex justify-between">
      <Skeleton className="w-20 h-5" />
      <Skeleton className="w-16 h-5" />
    </div>
  </div>
);

export const TableRowSkeleton: React.FC = () => (
  <div className="flex items-center gap-4 py-4 px-4 border-b border-border/50">
    <Skeleton className="w-6 h-4" />
    <Skeleton className="w-8 h-8 rounded-full" />
    <div className="flex-1 space-y-1">
      <Skeleton className="w-24 h-4" />
      <Skeleton className="w-12 h-3" />
    </div>
    <Skeleton className="w-20 h-4" />
    <Skeleton className="w-16 h-4" />
    <Skeleton className="w-24 h-4" />
  </div>
);
