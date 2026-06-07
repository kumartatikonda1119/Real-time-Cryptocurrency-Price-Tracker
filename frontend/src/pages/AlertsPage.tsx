import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, BellOff, Trash2, Plus, X, ArrowUpRight, ArrowDownRight, CheckCircle2 } from 'lucide-react';
import { useCoins } from '@/services/cryptoApi';
import { useAlertsStore } from '@/store/useAlertsStore';
import { useCryptoStore } from '@/store/useCryptoStore';
import { useAuthStore } from '@/store/useAuthStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, coinIdToSymbol } from '@/utils';
import { Link } from 'react-router-dom';

const AlertsPage: React.FC = () => {
  const { data: coins } = useCoins(1, 100);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { alerts, isLoading, createAlert, toggleAlert, deleteAlert } = useAlertsStore();
  const tickers = useCryptoStore((s) => s.tickers);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCoinId, setSelectedCoinId] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [direction, setDirection] = useState<'above' | 'below'>('above');
  const [searchQuery, setSearchQuery] = useState('');

  const selectedCoinObj = useMemo(() => {
    if (!coins) return null;
    return coins.find((c) => c.id === selectedCoinId);
  }, [coins, selectedCoinId]);

  const filteredCoinsSearch = useMemo(() => {
    if (!coins || !searchQuery) return [];
    return coins
      .filter(
        (c) =>
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.symbol.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .slice(0, 5);
  }, [coins, searchQuery]);

  const handleCoinSelect = (coinId: string, currentPrice: number) => {
    setSelectedCoinId(coinId);
    setTargetPrice(currentPrice.toFixed(2));
    setSearchQuery('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCoinId || !targetPrice || !direction) return;

    const coinName = selectedCoinObj?.name || selectedCoinId;
    const parsedPrice = parseFloat(targetPrice);

    await createAlert(selectedCoinId, coinName, parsedPrice, direction);
    setModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setSelectedCoinId('');
    setTargetPrice('');
    setDirection('above');
    setSearchQuery('');
  };

  const getAlertWithDetails = (alert: any) => {
    const wsSymbol = coinIdToSymbol(alert.coinId);
    const ticker = tickers.get(wsSymbol);
    const currentPrice = ticker ? ticker.price : null;

    let percentageDiff = 0;
    if (currentPrice) {
      percentageDiff = ((alert.targetPrice - currentPrice) / currentPrice) * 100;
    }

    return {
      ...alert,
      currentPrice,
      percentageDiff,
    };
  };

  const detailedAlerts = useMemo(() => {
    return alerts.map((alert) => getAlertWithDetails(alert));
  }, [alerts, tickers]);

  if (!isAuthenticated) {
    return (
      <Card hover={false} className="flex flex-col items-center justify-center text-center p-12 bg-surface/20 min-h-[400px]">
        <div className="w-16 h-16 rounded-full bg-white/[0.02] border border-border/50 flex items-center justify-center mb-4 text-muted">
          <Bell className="w-8 h-8" />
        </div>
        <h3 className="font-bold text-lg mb-1">Price Alerts</h3>
        <p className="text-muted text-sm max-w-sm mb-6">
          Log in or register to set real-time price alerts and receive notifications when targets are triggered.
        </p>
        <Link to="/auth">
          <Button variant="primary">Log In / Sign Up</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Bell className="w-6 h-6 text-primary animate-pulse" />
            Price Alerts
          </h1>
          <p className="text-muted text-sm">Create and manage alerts triggered by real-time Binance updates</p>
        </div>
        <Button onClick={() => setModalOpen(true)} variant="primary" icon={<Plus className="w-4 h-4" />}>
          Create Alert
        </Button>
      </div>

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
      ) : detailedAlerts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {detailedAlerts.map((alert) => {
            const alertId = alert.id || alert._id;
            return (
              <motion.div
                layout
                key={alertId}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative"
              >
                <Card className={`relative overflow-hidden ${!alert.isActive ? 'opacity-60' : ''}`}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold text-sm">{alert.coinName}</span>
                      <span className="text-xs uppercase text-muted font-medium">
                        {coinIdToSymbol(alert.coinId).replace('usdt', '')}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleAlert(alertId, !alert.isActive)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          alert.isActive
                            ? 'text-muted hover:text-white hover:bg-white/5'
                            : 'text-primary hover:text-primary-hover hover:bg-primary/10'
                        }`}
                        title={alert.isActive ? 'Mute Alert' : 'Activate Alert'}
                      >
                        {alert.isActive ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => deleteAlert(alertId)}
                        className="p-1.5 rounded-lg text-muted hover:text-danger hover:bg-danger/10 transition-colors"
                        title="Delete Alert"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg font-bold">{formatCurrency(alert.targetPrice)}</span>
                    <Badge variant={alert.direction === 'above' ? 'success' : 'danger'}>
                      {alert.direction === 'above' ? (
                        <ArrowUpRight className="w-3 h-3 inline mr-0.5" />
                      ) : (
                        <ArrowDownRight className="w-3 h-3 inline mr-0.5" />
                      )}
                      {alert.direction === 'above' ? 'Goes Above' : 'Goes Below'}
                    </Badge>
                  </div>

                  <div className="text-xs text-muted pt-3 border-t border-border/30 flex justify-between items-center">
                    <div>
                      {alert.triggered ? (
                        <span className="text-success flex items-center gap-1 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Triggered
                        </span>
                      ) : alert.currentPrice ? (
                        <span>
                          Live:{' '}
                          <span className="font-semibold text-white/80">
                            {formatCurrency(alert.currentPrice)}
                          </span>
                        </span>
                      ) : (
                        <span>Tracking...</span>
                      )}
                    </div>
                    <div>
                      {!alert.triggered && alert.percentageDiff !== 0 && alert.isActive && (
                        <span className={alert.percentageDiff > 0 ? 'text-success' : 'text-danger'}>
                          {alert.percentageDiff > 0 ? '+' : ''}
                          {alert.percentageDiff.toFixed(1)}% away
                        </span>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <Card hover={false} className="flex flex-col items-center justify-center text-center p-12 bg-surface/20">
          <div className="w-16 h-16 rounded-full bg-white/[0.02] border border-border/50 flex items-center justify-center mb-4 text-muted">
            <Bell className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-lg mb-1">No Alerts Set</h3>
          <p className="text-muted text-sm max-w-sm mb-6">
            Get notified immediately when your selected crypto rises above or falls below target prices.
          </p>
          <Button onClick={() => setModalOpen(true)} variant="primary" icon={<Plus className="w-4 h-4" />}>
            Set First Alert
          </Button>
        </Card>
      )}

      {/* Modal Dialog */}
      <AnimatePresence>
        {modalOpen && (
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
                  onClick={() => setModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/5 transition-colors text-muted hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted">Asset</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search (e.g. bitcoin, ethereum)..."
                      value={selectedCoinObj ? selectedCoinObj.name : searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setSelectedCoinId('');
                      }}
                      disabled={!!selectedCoinId}
                      className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      required
                    />
                    {selectedCoinId && (
                      <button
                        type="button"
                        onClick={() => resetForm()}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-primary font-semibold hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {/* Autocomplete list */}
                  {searchQuery && !selectedCoinId && (
                    <div className="mt-1 rounded-xl bg-background border border-border overflow-hidden divide-y divide-border/30">
                      {filteredCoinsSearch.map((coin) => (
                        <div
                          key={coin.id}
                          onClick={() => handleCoinSelect(coin.id, coin.current_price)}
                          className="flex items-center gap-3 p-2.5 cursor-pointer hover:bg-white/[0.03] transition-colors"
                        >
                          <img src={coin.image} alt={coin.name} className="w-6 h-6 rounded-full" />
                          <div>
                            <span className="font-semibold text-xs">{coin.name}</span>
                            <span className="text-[10px] text-muted ml-2 uppercase">{coin.symbol}</span>
                          </div>
                          <span className="ml-auto text-xs text-muted">${coin.current_price.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted">Direction</label>
                    <select
                      value={direction}
                      onChange={(e) => setDirection(e.target.value as 'above' | 'below')}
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
                      value={targetPrice}
                      onChange={(e) => setTargetPrice(e.target.value)}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      required
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-3 border-t border-border/30 mt-6">
                  <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" disabled={!selectedCoinId || !targetPrice}>
                    Create Alert
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AlertsPage;
