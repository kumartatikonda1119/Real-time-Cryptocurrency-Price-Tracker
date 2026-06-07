import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Activity, Coins } from 'lucide-react';
import { useCoins, useMarketStats } from '@/services/cryptoApi';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useConnectionStatus, useAllTickers } from '@/store/useCryptoStore';
import { StatCard, Card } from '@/components/ui/Card';
import { PriceChange, AnimatedPrice, ConnectionStatus } from '@/components/shared/PriceChange';
import { CoinCardSkeleton, Skeleton } from '@/components/ui/Skeleton';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatCompactNumber, coinIdToSymbol } from '@/utils';

const DashboardPage: React.FC = () => {
  useWebSocket();
  const { data: coins, isLoading } = useCoins(1, 50);
  const { data: marketStats } = useMarketStats();
  const connectionStatus = useConnectionStatus();
  const tickers = useAllTickers();

  // Merge CoinGecko data with real-time Binance tickers
  const mergedCoins = useMemo(() => {
    if (!coins) return [];
    const tickerMap = new Map(tickers.map((t) => [t.symbol, t]));
    return coins.map((coin) => {
      const wsSymbol = coinIdToSymbol(coin.id);
      const ticker = tickerMap.get(wsSymbol);
      if (ticker) {
        return {
          ...coin,
          current_price: ticker.price,
          price_change_percentage_24h: ticker.changePercent24h,
          high_24h: ticker.high24h,
          low_24h: ticker.low24h,
          total_volume: ticker.quoteVolume,
        };
      }
      return coin;
    });
  }, [coins, tickers]);

  const topGainers = useMemo(() =>
    [...mergedCoins].sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h).slice(0, 5),
    [mergedCoins]
  );

  const topLosers = useMemo(() =>
    [...mergedCoins].sort((a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h).slice(0, 5),
    [mergedCoins]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted text-sm">Real-time cryptocurrency market overview</p>
        </div>
        <ConnectionStatus status={connectionStatus} />
      </div>

      {/* Market Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {marketStats ? (
          <>
            <StatCard
              title="Total Market Cap"
              value={`$${formatCompactNumber(marketStats.totalMarketCap)}`}
              change={`${marketStats.marketCapChange >= 0 ? '+' : ''}${marketStats.marketCapChange.toFixed(2)}%`}
              changePositive={marketStats.marketCapChange >= 0}
              icon={<DollarSign className="w-5 h-5" />}
            />
            <StatCard
              title="24h Volume"
              value={`$${formatCompactNumber(marketStats.totalVolume)}`}
              icon={<BarChart3 className="w-5 h-5" />}
            />
            <StatCard
              title="BTC Dominance"
              value={`${marketStats.btcDominance.toFixed(1)}%`}
              icon={<Activity className="w-5 h-5" />}
            />
            <StatCard
              title="Active Cryptocurrencies"
              value={marketStats.activeCoins.toLocaleString()}
              icon={<Coins className="w-5 h-5" />}
            />
          </>
        ) : (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-card rounded-2xl p-6">
              <Skeleton className="w-20 h-4 mb-3" />
              <Skeleton className="w-32 h-8 mb-2" />
              <Skeleton className="w-16 h-4" />
            </div>
          ))
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Coin List - 2 cols */}
        <div className="lg:col-span-2">
          <Card hover={false} className="!p-0 overflow-hidden">
            <div className="p-5 border-b border-border/50 flex items-center justify-between">
              <h2 className="font-bold text-lg">Live Prices</h2>
              <Badge variant="info" pulse>
                {connectionStatus === 'connected' ? 'LIVE' : 'OFFLINE'}
              </Badge>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full" role="table">
                <thead>
                  <tr className="text-xs font-semibold text-muted uppercase tracking-wider border-b border-border/50">
                    <th className="text-left py-3 px-5 w-8">#</th>
                    <th className="text-left py-3 px-3">Name</th>
                    <th className="text-right py-3 px-3">Price</th>
                    <th className="text-right py-3 px-3">24h</th>
                    <th className="text-right py-3 px-5 hidden md:table-cell">Market Cap</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading
                    ? Array.from({ length: 15 }).map((_, i) => (
                        <tr key={i} className="border-b border-border/30">
                          <td colSpan={5} className="py-4 px-5"><Skeleton className="w-full h-6" /></td>
                        </tr>
                      ))
                    : mergedCoins.slice(0, 20).map((coin) => (
                        <tr
                          key={coin.id}
                          className="border-b border-border/30 hover:bg-white/[0.02] transition-colors cursor-pointer"
                        >
                          <td className="py-3.5 px-5 text-sm text-muted">{coin.market_cap_rank}</td>
                          <td className="py-3.5 px-3">
                            <Link to={`/dashboard/coin/${coin.id}`} className="flex items-center gap-3">
                              <img src={coin.image} alt={coin.name} className="w-7 h-7 rounded-full" loading="lazy" />
                              <div>
                                <p className="font-semibold text-sm">{coin.name}</p>
                                <p className="text-xs text-muted uppercase">{coin.symbol}</p>
                              </div>
                            </Link>
                          </td>
                          <td className="py-3.5 px-3 text-right">
                            <AnimatedPrice price={coin.current_price} className="text-sm" />
                          </td>
                          <td className="py-3.5 px-3 text-right">
                            <PriceChange value={coin.price_change_percentage_24h} />
                          </td>
                          <td className="py-3.5 px-5 text-right text-sm text-muted hidden md:table-cell">
                            ${formatCompactNumber(coin.market_cap)}
                          </td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Sidebar Widgets - 1 col */}
        <div className="space-y-6">
          {/* Top Gainers */}
          <Card hover={false}>
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-success" />
              <h3 className="font-bold">Top Gainers</h3>
            </div>
            <div className="space-y-2">
              {topGainers.map((coin) => (
                <Link
                  key={coin.id}
                  to={`/dashboard/coin/${coin.id}`}
                  className="flex items-center justify-between py-2 px-2 rounded-lg hover:bg-white/[0.03] transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <img src={coin.image} alt={coin.name} className="w-6 h-6 rounded-full" loading="lazy" />
                    <span className="text-sm font-medium">{coin.symbol.toUpperCase()}</span>
                  </div>
                  <PriceChange value={coin.price_change_percentage_24h} showIcon={false} />
                </Link>
              ))}
            </div>
          </Card>

          {/* Top Losers */}
          <Card hover={false}>
            <div className="flex items-center gap-2 mb-4">
              <TrendingDown className="w-5 h-5 text-danger" />
              <h3 className="font-bold">Top Losers</h3>
            </div>
            <div className="space-y-2">
              {topLosers.map((coin) => (
                <Link
                  key={coin.id}
                  to={`/dashboard/coin/${coin.id}`}
                  className="flex items-center justify-between py-2 px-2 rounded-lg hover:bg-white/[0.03] transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <img src={coin.image} alt={coin.name} className="w-6 h-6 rounded-full" loading="lazy" />
                    <span className="text-sm font-medium">{coin.symbol.toUpperCase()}</span>
                  </div>
                  <PriceChange value={coin.price_change_percentage_24h} showIcon={false} />
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
