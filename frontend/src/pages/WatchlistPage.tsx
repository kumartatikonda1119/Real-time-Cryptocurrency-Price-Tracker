import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Star, Trash2, Plus, Search, HelpCircle } from 'lucide-react';
import { useCoins } from '@/services/cryptoApi';
import { useWatchlistStore } from '@/store/useWatchlistStore';
import { useAllTickers } from '@/store/useCryptoStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PriceChange, AnimatedPrice } from '@/components/shared/PriceChange';
import { Skeleton } from '@/components/ui/Skeleton';
import { Badge } from '@/components/ui/Badge';
import { formatCompactNumber, coinIdToSymbol } from '@/utils';

const WatchlistPage: React.FC = () => {
  const { data: coins, isLoading } = useCoins(1, 100); // Fetch top 100 coins
  const { watchlist, addToWatchlist, removeFromWatchlist } = useWatchlistStore();
  const tickers = useAllTickers();
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Sync CoinGecko metadata with real-time tickers
  const watchlistedCoins = useMemo(() => {
    if (!coins) return [];
    const tickerMap = new Map(tickers.map((t) => [t.symbol, t]));
    
    return coins
      .filter((coin) => watchlist.includes(coin.id))
      .map((coin) => {
        const wsSymbol = coinIdToSymbol(coin.id);
        const ticker = tickerMap.get(wsSymbol);
        if (ticker) {
          return {
            ...coin,
            current_price: ticker.price,
            price_change_percentage_24h: ticker.changePercent24h,
            high_24h: ticker.high24h,
            low_24h: ticker.low24h,
          };
        }
        return coin;
      });
  }, [coins, watchlist, tickers]);

  // Find coins NOT in watchlist to add
  const addableCoins = useMemo(() => {
    if (!coins) return [];
    return coins
      .filter((coin) => !watchlist.includes(coin.id))
      .filter(
        (coin) =>
          coin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          coin.symbol.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .slice(0, 5);
  }, [coins, watchlist, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Star className="w-6 h-6 text-warning fill-warning" />
            Watchlist
          </h1>
          <p className="text-muted text-sm">Monitor your favorite cryptocurrencies in real-time</p>
        </div>
        <Button
          onClick={() => setIsAdding(!isAdding)}
          variant={isAdding ? 'secondary' : 'primary'}
          icon={<Plus className="w-4 h-4" />}
        >
          {isAdding ? 'Close Search' : 'Add Coin'}
        </Button>
      </div>

      {/* Add to Watchlist Panel */}
      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card hover={false} className="bg-surface/50 border-dashed border-border/80">
              <div className="max-w-md space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                  <input
                    type="text"
                    placeholder="Search by name or symbol (e.g. bitcoin, eth)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <div className="space-y-2">
                  {addableCoins.length > 0 ? (
                    addableCoins.map((coin) => (
                      <div
                        key={coin.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-background/50 hover:bg-white/[0.03] transition-colors border border-border/40"
                      >
                        <div className="flex items-center gap-3">
                          <img src={coin.image} alt={coin.name} className="w-6 h-6 rounded-full" />
                          <div>
                            <span className="font-semibold text-sm">{coin.name}</span>
                            <span className="text-xs text-muted ml-2 uppercase">{coin.symbol}</span>
                          </div>
                        </div>
                        <Button
                          onClick={() => {
                            addToWatchlist(coin.id);
                            setSearchQuery('');
                          }}
                          size="sm"
                          variant="outline"
                        >
                          Add
                        </Button>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-muted py-2">No match found or all matching coins are watchlisted.</p>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Watchlist Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-card rounded-2xl p-6">
              <Skeleton className="w-24 h-4 mb-3" />
              <Skeleton className="w-36 h-8 mb-2" />
              <Skeleton className="w-16 h-4" />
            </div>
          ))}
        </div>
      ) : watchlistedCoins.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {watchlistedCoins.map((coin) => (
            <motion.div
              layout
              key={coin.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="relative overflow-hidden group">
                <div className="flex items-center justify-between mb-4">
                  <Link to={`/dashboard/coin/${coin.id}`} className="flex items-center gap-3">
                    <img src={coin.image} alt={coin.name} className="w-8 h-8 rounded-full" />
                    <div>
                      <h3 className="font-bold text-sm leading-tight">{coin.name}</h3>
                      <span className="text-xs text-muted uppercase font-medium">{coin.symbol}</span>
                    </div>
                  </Link>

                  <button
                    onClick={() => removeFromWatchlist(coin.id)}
                    className="p-1.5 rounded-lg text-muted hover:text-danger hover:bg-danger/10 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                    title="Remove from watchlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-baseline justify-between mb-2">
                  <AnimatedPrice price={coin.current_price} className="text-xl font-bold" />
                  <PriceChange value={coin.price_change_percentage_24h} />
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-border/30 text-xs text-muted">
                  <div>
                    <p>24h High</p>
                    <p className="font-semibold text-white/90 mt-0.5">${coin.high_24h.toLocaleString()}</p>
                  </div>
                  <div>
                    <p>24h Low</p>
                    <p className="font-semibold text-white/90 mt-0.5">${coin.low_24h.toLocaleString()}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <Card hover={false} className="flex flex-col items-center justify-center text-center p-12 bg-surface/20">
          <div className="w-16 h-16 rounded-full bg-white/[0.02] border border-border/50 flex items-center justify-center mb-4 text-muted">
            <Star className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-lg mb-1">Your Watchlist is Empty</h3>
          <p className="text-muted text-sm max-w-sm mb-6">
            Add your favorite cryptocurrencies to keep track of their live price updates.
          </p>
          <Button onClick={() => setIsAdding(true)} variant="primary" icon={<Plus className="w-4 h-4" />}>
            Add Your First Coin
          </Button>
        </Card>
      )}
    </div>
  );
};

export default WatchlistPage;
