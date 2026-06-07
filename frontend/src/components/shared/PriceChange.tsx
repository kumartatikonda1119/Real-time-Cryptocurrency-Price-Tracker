import React, { memo, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn, formatPercent } from '@/utils';

interface PriceChangeProps {
  value: number;
  showIcon?: boolean;
  className?: string;
}

export const PriceChange: React.FC<PriceChangeProps> = memo(({ value, showIcon = true, className }) => {
  const isPositive = value >= 0;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-semibold text-sm',
        isPositive ? 'text-success' : 'text-danger',
        className
      )}
      aria-label={`${isPositive ? 'Up' : 'Down'} ${Math.abs(value).toFixed(2)} percent`}
    >
      {showIcon && (isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />)}
      {formatPercent(value)}
    </span>
  );
});
PriceChange.displayName = 'PriceChange';

// Price with flash animation on change
export const AnimatedPrice: React.FC<{
  price: number;
  previousPrice?: number;
  className?: string;
}> = memo(({ price, previousPrice, className }) => {
  const [flashClass, setFlashClass] = useState('');
  const prevRef = useRef(previousPrice ?? price);

  useEffect(() => {
    if (price > prevRef.current) {
      setFlashClass('flash-up');
    } else if (price < prevRef.current) {
      setFlashClass('flash-down');
    }
    prevRef.current = price;

    const timer = setTimeout(() => setFlashClass(''), 600);
    return () => clearTimeout(timer);
  }, [price]);

  return (
    <span className={cn('font-mono font-bold transition-colors rounded px-1', flashClass, className)}>
      ${price < 1 ? price.toFixed(6) : price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
    </span>
  );
});
AnimatedPrice.displayName = 'AnimatedPrice';

export const ConnectionStatus: React.FC<{
  status: 'connected' | 'connecting' | 'disconnected';
}> = ({ status }) => {
  const colors = {
    connected: 'bg-success',
    connecting: 'bg-warning',
    disconnected: 'bg-danger',
  };
  const labels = {
    connected: 'Live',
    connecting: 'Connecting...',
    disconnected: 'Disconnected',
  };

  return (
    <div className="flex items-center gap-2 text-xs" role="status" aria-live="polite">
      <span className="relative flex h-2.5 w-2.5">
        {status === 'connected' && (
          <span className={cn('animate-ping absolute inline-flex h-full w-full rounded-full opacity-75', colors[status])} />
        )}
        <span className={cn('relative inline-flex rounded-full h-2.5 w-2.5', colors[status])} />
      </span>
      <span className="text-muted">{labels[status]}</span>
    </div>
  );
};
