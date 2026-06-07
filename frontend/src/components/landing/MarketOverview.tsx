import React from 'react';
import { motion } from 'framer-motion';
import { useCoins } from '@/services/cryptoApi';
import { PriceChange } from '@/components/shared/PriceChange';
import { TableRowSkeleton } from '@/components/ui/Skeleton';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';
import { formatCurrency, formatCompactNumber } from '@/utils';
import { Link } from 'react-router-dom';

export const MarketOverview: React.FC = () => {
  const { data: coins, isLoading } = useCoins(1, 20);
  const { ref, isIntersecting } = useIntersectionObserver({ threshold: 0.05 });

  return (
    <section className="py-24 relative" id="market" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isIntersecting ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="text-primary text-sm font-semibold uppercase tracking-wider">Live Market</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-3 mb-4">
            Market <span className="gradient-text">Overview</span>
          </h2>
          <p className="text-muted max-w-xl mx-auto">
            Real-time prices for the top cryptocurrencies by market cap.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isIntersecting ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="glass-card rounded-2xl overflow-hidden"
        >
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 px-6 py-4 text-xs font-semibold text-muted uppercase tracking-wider border-b border-border/50">
            <div className="col-span-1">#</div>
            <div className="col-span-3">Name</div>
            <div className="col-span-2 text-right">Price</div>
            <div className="col-span-2 text-right">24h Change</div>
            <div className="col-span-2 text-right hidden sm:block">Market Cap</div>
            <div className="col-span-2 text-right hidden md:block">Volume (24h)</div>
          </div>

          {/* Loading */}
          {isLoading && Array.from({ length: 10 }).map((_, i) => <TableRowSkeleton key={i} />)}

          {/* Data Rows */}
          {coins?.map((coin, i) => (
            <Link
              key={coin.id}
              to={`/dashboard/coin/${coin.id}`}
              className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-white/[0.02] transition-colors border-b border-border/30 last:border-0 cursor-pointer"
            >
              <div className="col-span-1 text-sm text-muted">{coin.market_cap_rank}</div>
              <div className="col-span-3 flex items-center gap-3">
                <img src={coin.image} alt={coin.name} className="w-8 h-8 rounded-full" loading="lazy" />
                <div>
                  <p className="font-semibold text-sm">{coin.name}</p>
                  <p className="text-xs text-muted uppercase">{coin.symbol}</p>
                </div>
              </div>
              <div className="col-span-2 text-right font-mono font-semibold text-sm">
                {formatCurrency(coin.current_price)}
              </div>
              <div className="col-span-2 text-right">
                <PriceChange value={coin.price_change_percentage_24h} />
              </div>
              <div className="col-span-2 text-right text-sm text-muted hidden sm:block">
                ${formatCompactNumber(coin.market_cap)}
              </div>
              <div className="col-span-2 text-right text-sm text-muted hidden md:block">
                ${formatCompactNumber(coin.total_volume)}
              </div>
            </Link>
          ))}
        </motion.div>

        <div className="text-center mt-8">
          <Link to="/dashboard">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="text-primary hover:text-primary-light font-semibold text-sm transition-colors"
            >
              View All Coins →
            </motion.button>
          </Link>
        </div>
      </div>
    </section>
  );
};
