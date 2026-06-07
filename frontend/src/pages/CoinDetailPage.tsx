import React, { useState, useMemo, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Star, Bell, TrendingUp, TrendingDown, X } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip as ChartTooltip,
  Legend,
} from 'chart.js';
import { useCoinDetail, useCoinChart } from '@/services/cryptoApi';
import { useTickerBySymbol } from '@/store/useCryptoStore';
import { useWatchlistStore } from '@/store/useWatchlistStore';
import { useAlertsStore } from '@/store/useAlertsStore';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { AnimatedPrice, PriceChange } from '@/components/shared/PriceChange';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatCurrency, formatCompactNumber, coinIdToSymbol } from '@/utils';
import type { TimeRange } from '@/types';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, ChartTooltip, Legend);

const TIME_RANGES: { label: string; value: TimeRange }[] = [
  { label: '24H', value: '24h' },
  { label: '7D', value: '7d' },
  { label: '30D', value: '30d' },
  { label: '90D', value: '90d' },
  { label: '1Y', value: '1y' },
];

const CoinDetailPage: React.FC = () => {
  const { coinId } = useParams<{ coinId: string }>();
  const [timeRange, setTimeRange] = useState<TimeRange>('7d');
  const { data: coin, isLoading } = useCoinDetail(coinId || '');
  const { data: chartData, isLoading: chartLoading } = useCoinChart(coinId || '', timeRange);
  const wsSymbol = coinId ? coinIdToSymbol(coinId) : '';
  const ticker = useTickerBySymbol(wsSymbol);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { watchlist, addToWatchlist, removeFromWatchlist } = useWatchlistStore();
  const { createAlert } = useAlertsStore();

  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [alertTargetPrice, setAlertTargetPrice] = useState('');
  const [alertDirection, setAlertDirection] = useState<'above' | 'below'>('above');

  const currentPrice = ticker?.price ?? coin?.current_price ?? 0;
  const inWatchlist = coinId ? watchlist.includes(coinId) : false;

  const handleWatchlistClick = async () => {
    if (!coinId) return;
    if (inWatchlist) {
      await removeFromWatchlist(coinId);
    } else {
      await addToWatchlist(coinId);
    }
  };

  const handleAlertClick = () => {
    if (!isAuthenticated) return;
    setAlertTargetPrice(currentPrice.toString());
    setAlertModalOpen(true);
  };

  const handleCreateAlertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coinId || !alertTargetPrice) return;
    await createAlert(coinId, coin?.name || coinId, parseFloat(alertTargetPrice), alertDirection);
    setAlertModalOpen(false);
  };

  const changePercent = ticker?.changePercent24h ?? coin?.price_change_percentage_24h ?? 0;
  const isPositive = changePercent >= 0;

  const chartConfig = useMemo(() => {
    if (!chartData?.prices) return null;
    const prices = chartData.prices;
    const labels = prices.map(([timestamp]) => {
      const date = new Date(timestamp);
      if (timeRange === '24h') return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (timeRange === '7d' || timeRange === '30d') return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
      return date.toLocaleDateString([], { month: 'short', year: '2-digit' });
    });

    return {
      labels,
      datasets: [{
        label: 'Price',
        data: prices.map(([, price]) => price),
        borderColor: isPositive ? '#00FF7F' : '#FF4D6D',
        borderWidth: 2,
        fill: true,
        backgroundColor: (context: any) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return;
          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          gradient.addColorStop(0, isPositive ? 'rgba(0, 255, 127, 0.15)' : 'rgba(255, 77, 109, 0.15)');
          gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
          return gradient;
        },
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: isPositive ? '#00FF7F' : '#FF4D6D',
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 2,
      }],
    };
  }, [chartData, isPositive, timeRange]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#111827',
        titleColor: '#94A3B8',
        bodyColor: '#fff',
        borderColor: '#1E293B',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        callbacks: {
          label: (ctx: any) => `$${ctx.parsed.y.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#64748B', maxTicksLimit: 8, font: { size: 11 } },
        border: { display: false },
      },
      y: {
        position: 'right' as const,
        grid: { color: 'rgba(255,255,255,0.03)' },
        ticks: {
          color: '#64748B',
          font: { size: 11 },
          callback: (value: any) => `$${Number(value).toLocaleString()}`,
        },
        border: { display: false },
      },
    },
  }), []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="w-48 h-8" />
        <Skeleton className="w-full h-96 rounded-2xl" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Back button */}
      <Link to="/dashboard" className="inline-flex items-center gap-2 text-muted hover:text-white text-sm transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {coin && <img src={coin.image} alt={coin.name} className="w-12 h-12 rounded-full" />}
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{coin?.name}</h1>
              <Badge>{coin?.symbol?.toUpperCase()}</Badge>
              <Badge variant="info">Rank #{coin?.market_cap_rank}</Badge>
            </div>
            <div className="flex items-center gap-4 mt-1">
              <AnimatedPrice price={currentPrice} className="text-3xl" />
              <PriceChange value={changePercent} className="text-base" />
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant={inWatchlist ? 'secondary' : 'outline'}
            size="sm"
            onClick={handleWatchlistClick}
            icon={<Star className={`w-4.5 h-4.5 ${inWatchlist ? 'text-warning fill-warning' : ''}`} />}
          >
            {inWatchlist ? 'Watchlisted' : 'Watchlist'}
          </Button>
          {isAuthenticated && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleAlertClick}
              icon={<Bell className="w-4 h-4" />}
            >
              Alert
            </Button>
          )}
        </div>
      </div>

      {/* Chart */}
      <Card hover={false} className="!p-0 overflow-hidden">
        <div className="p-5 border-b border-border/50 flex items-center justify-between">
          <h2 className="font-bold">Price Chart</h2>
          <div className="flex gap-1 p-1 rounded-xl bg-surface">
            {TIME_RANGES.map((tr) => (
              <button
                key={tr.value}
                onClick={() => setTimeRange(tr.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  timeRange === tr.value
                    ? 'bg-primary text-white'
                    : 'text-muted hover:text-white hover:bg-white/5'
                }`}
              >
                {tr.label}
              </button>
            ))}
          </div>
        </div>
        <div className="p-5 h-[400px]">
          {chartLoading ? (
            <div className="flex items-center justify-center h-full">
              <Skeleton className="w-full h-full rounded-xl" />
            </div>
          ) : chartConfig ? (
            <Line data={chartConfig} options={chartOptions} />
          ) : null}
        </div>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card hover={false} className="text-center">
          <p className="text-xs text-muted mb-1">24h High</p>
          <p className="font-bold text-success">{formatCurrency(ticker?.high24h ?? coin?.high_24h ?? 0)}</p>
        </Card>
        <Card hover={false} className="text-center">
          <p className="text-xs text-muted mb-1">24h Low</p>
          <p className="font-bold text-danger">{formatCurrency(ticker?.low24h ?? coin?.low_24h ?? 0)}</p>
        </Card>
        <Card hover={false} className="text-center">
          <p className="text-xs text-muted mb-1">Market Cap</p>
          <p className="font-bold">${formatCompactNumber(coin?.market_cap ?? 0)}</p>
        </Card>
        <Card hover={false} className="text-center">
          <p className="text-xs text-muted mb-1">Volume (24h)</p>
          <p className="font-bold">${formatCompactNumber(coin?.total_volume ?? 0)}</p>
        </Card>
      </div>

      {/* Alert Modal */}
      <AnimatePresence>
        {alertModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card border border-border w-full max-w-md rounded-2xl overflow-hidden shadow-xl"
            >
              <div className="p-5 border-b border-border/50 flex items-center justify-between">
                <h3 className="font-bold text-lg">Create Price Alert</h3>
                <button
                  onClick={() => setAlertModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/5 transition-colors text-muted hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateAlertSubmit} className="p-5 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-muted">Asset</label>
                  <div className="text-sm font-bold mt-1 bg-surface px-3 py-2 rounded-xl border border-border/50 text-muted">
                    {coin?.name} ({coin?.symbol?.toUpperCase()})
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted">Direction</label>
                    <select
                      value={alertDirection}
                      onChange={(e) => setAlertDirection(e.target.value as 'above' | 'below')}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    >
                      <option value="above">Goes Above</option>
                      <option value="below">Goes Below</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-muted">Target Price (USD)</label>
                    <input
                      type="number"
                      step="any"
                      placeholder="0.00"
                      value={alertTargetPrice}
                      onChange={(e) => setAlertTargetPrice(e.target.value)}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      required
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-3 border-t border-border/30 mt-6">
                  <Button type="button" variant="outline" onClick={() => setAlertModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" disabled={!alertTargetPrice}>
                    Create Alert
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default CoinDetailPage;
