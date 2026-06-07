import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { useCoins } from '@/services/cryptoApi';
import { formatCurrency, formatPercent } from '@/utils';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';

export const TopMovers: React.FC = () => {
  const { data: coins } = useCoins(1, 50);
  const { ref, isIntersecting } = useIntersectionObserver();

  if (!coins) return null;

  const sorted = [...coins].sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h);
  const gainers = sorted.slice(0, 5);
  const losers = sorted.slice(-5).reverse();

  const MoverCard: React.FC<{ coin: typeof coins[0]; rank: number }> = ({ coin, rank }) => {
    const isPositive = coin.price_change_percentage_24h >= 0;
    return (
      <div className="flex items-center justify-between py-3 px-4 rounded-xl hover:bg-white/[0.03] transition-colors">
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted w-5">{rank}</span>
          <img src={coin.image} alt={coin.name} className="w-7 h-7 rounded-full" loading="lazy" />
          <div>
            <p className="font-semibold text-sm">{coin.symbol.toUpperCase()}</p>
            <p className="text-xs text-muted">{formatCurrency(coin.current_price)}</p>
          </div>
        </div>
        <span className={`flex items-center gap-1 font-semibold text-sm ${isPositive ? 'text-success' : 'text-danger'}`}>
          {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
          {formatPercent(coin.price_change_percentage_24h)}
        </span>
      </div>
    );
  };

  return (
    <section className="py-16 relative" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Gainers */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isIntersecting ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="glass-card rounded-2xl p-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-success/10">
                <TrendingUp className="w-5 h-5 text-success" />
              </div>
              <h3 className="font-bold text-lg">Top Gainers</h3>
            </div>
            {gainers.map((coin, i) => (
              <MoverCard key={coin.id} coin={coin} rank={i + 1} />
            ))}
          </motion.div>

          {/* Losers */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isIntersecting ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="glass-card rounded-2xl p-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-danger/10">
                <TrendingDown className="w-5 h-5 text-danger" />
              </div>
              <h3 className="font-bold text-lg">Top Losers</h3>
            </div>
            {losers.map((coin, i) => (
              <MoverCard key={coin.id} coin={coin} rank={i + 1} />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
