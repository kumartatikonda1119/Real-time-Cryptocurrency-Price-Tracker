import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip as ChartTooltip, Legend } from 'chart.js';
import { Plus, Edit2, Trash2, Wallet, X, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { useCoins } from '@/services/cryptoApi';
import { usePortfolioStore, useRealTimePortfolio } from '@/store/usePortfolioStore';
import { useAuthStore } from '@/store/useAuthStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PriceChange, AnimatedPrice } from '@/components/shared/PriceChange';
import { Skeleton } from '@/components/ui/Skeleton';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatCompactNumber } from '@/utils';

ChartJS.register(ArcElement, ChartTooltip, Legend);

const PortfolioPage: React.FC = () => {
  const { data: coins, isLoading: coinsLoading } = useCoins(1, 100);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { addHolding, updateHolding, removeHolding } = usePortfolioStore();
  const { holdings, totalValue, totalCost, totalPnl, totalPnlPercent } = useRealTimePortfolio();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [selectedCoinId, setSelectedCoinId] = useState('');
  const [amount, setAmount] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Auto-fill buy price when coin is selected
  const handleCoinSelect = (coinId: string, currentPrice: number) => {
    setSelectedCoinId(coinId);
    setBuyPrice(currentPrice.toString());
    setSearchQuery('');
  };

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCoinId || !amount || !buyPrice) return;

    const parsedAmount = parseFloat(amount);
    const parsedBuyPrice = parseFloat(buyPrice);

    if (modalMode === 'add') {
      const coinName = selectedCoinObj?.name || selectedCoinId;
      await addHolding(selectedCoinId, coinName, parsedAmount, parsedBuyPrice);
    } else {
      await updateHolding(selectedCoinId, parsedAmount, parsedBuyPrice);
    }

    setModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setSelectedCoinId('');
    setAmount('');
    setBuyPrice('');
    setSearchQuery('');
  };

  const handleEditClick = (holding: any) => {
    setModalMode('edit');
    setSelectedCoinId(holding.coinId);
    setAmount(holding.amount.toString());
    setBuyPrice(holding.avgBuyPrice.toString());
    setModalOpen(true);
  };

  const handleAddClick = () => {
    setModalMode('add');
    resetForm();
    setModalOpen(true);
  };

  // Allocation chart config
  const chartData = useMemo(() => {
    if (holdings.length === 0) return null;
    
    // Sort by value desc
    const sorted = [...holdings].sort((a, b) => b.value - a.value);
    
    const labels = sorted.map((h) => h.coinName);
    const data = sorted.map((h) => h.value);

    // Dynamic colors
    const colors = [
      '#6366F1', // Indigo
      '#10B981', // Emerald
      '#F59E0B', // Amber
      '#EF4444', // Red
      '#8B5CF6', // Purple
      '#EC4899', // Pink
      '#06B6D4', // Cyan
      '#3B82F6', // Blue
    ];

    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor: colors.slice(0, sorted.length),
          borderColor: 'rgba(0,0,0,0.2)',
          borderWidth: 2,
        },
      ],
    };
  }, [holdings]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          color: '#94A3B8',
          font: { size: 12, family: 'Inter' },
          boxWidth: 12,
        },
      },
      tooltip: {
        backgroundColor: '#111827',
        borderColor: '#1E293B',
        borderWidth: 1,
        titleColor: '#94A3B8',
        bodyColor: '#FFF',
        callbacks: {
          label: (ctx: any) => ` $${ctx.raw.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
        },
      },
    },
    cutout: '70%',
  };

  if (!isAuthenticated) {
    return (
      <Card hover={false} className="flex flex-col items-center justify-center text-center p-12 bg-surface/20 min-h-[400px]">
        <div className="w-16 h-16 rounded-full bg-white/[0.02] border border-border/50 flex items-center justify-center mb-4 text-muted">
          <Wallet className="w-8 h-8" />
        </div>
        <h3 className="font-bold text-lg mb-1">Portfolio Tracker</h3>
        <p className="text-muted text-sm max-w-sm mb-6">
          Log in or register to create your personalized portfolio and track your profits and losses in real-time.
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
            <Wallet className="w-6 h-6 text-primary" />
            Portfolio
          </h1>
          <p className="text-muted text-sm">Real-time valuation and asset breakdown</p>
        </div>
        <Button onClick={handleAddClick} variant="primary" icon={<Plus className="w-4 h-4" />}>
          Add Transaction
        </Button>
      </div>

      {holdings.length > 0 ? (
        <>
          {/* Portfolio stats cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card hover={false}>
              <p className="text-xs text-muted mb-1">Total Balance</p>
              <AnimatedPrice price={totalValue} className="text-2xl font-bold" />
            </Card>
            <Card hover={false}>
              <p className="text-xs text-muted mb-1">Total Cost</p>
              <p className="text-2xl font-bold text-white/90">{formatCurrency(totalCost)}</p>
            </Card>
            <Card hover={false}>
              <p className="text-xs text-muted mb-1">Total P&L</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`text-2xl font-bold ${totalPnl >= 0 ? 'text-success' : 'text-danger'}`}>
                  {formatCurrency(totalPnl)}
                </span>
                <Badge variant={totalPnl >= 0 ? 'success' : 'danger'}>
                  {totalPnl >= 0 ? '+' : ''}
                  {totalPnlPercent.toFixed(2)}%
                </Badge>
              </div>
            </Card>
          </div>

          {/* Allocation & Table Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Table */}
            <div className="lg:col-span-2">
              <Card hover={false} className="!p-0 overflow-hidden">
                <div className="p-5 border-b border-border/50">
                  <h2 className="font-bold text-lg">Asset Allocation</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-xs font-semibold text-muted uppercase tracking-wider border-b border-border/50">
                        <th className="text-left py-3 px-5">Asset</th>
                        <th className="text-right py-3 px-3">Price</th>
                        <th className="text-right py-3 px-3">Amount</th>
                        <th className="text-right py-3 px-3">Value</th>
                        <th className="text-right py-3 px-3">Profit/Loss</th>
                        <th className="text-right py-3 px-5">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {holdings.map((holding) => (
                        <tr
                          key={holding.coinId}
                          className="border-b border-border/30 hover:bg-white/[0.01] transition-colors"
                        >
                          <td className="py-3.5 px-5">
                            <span className="font-semibold text-sm block">{holding.coinName}</span>
                            <span className="text-xs text-muted block uppercase">
                              Avg. Buy: {formatCurrency(holding.avgBuyPrice)}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-right">
                            <AnimatedPrice price={holding.currentPrice || 0} className="text-sm" />
                          </td>
                          <td className="py-3.5 px-3 text-right font-medium text-sm">
                            {holding.amount.toLocaleString(undefined, { maximumFractionDigits: 6 })}
                          </td>
                          <td className="py-3.5 px-3 text-right font-semibold text-sm">
                            {formatCurrency(holding.value || 0)}
                          </td>
                          <td className="py-3.5 px-3 text-right">
                            <span className={`text-sm font-semibold block ${(holding.pnl || 0) >= 0 ? 'text-success' : 'text-danger'}`}>
                              {formatCurrency(holding.pnl || 0)}
                            </span>
                            <span className={`text-xs block font-medium ${(holding.pnl || 0) >= 0 ? 'text-success/90' : 'text-danger/90'}`}>
                              {(holding.pnlPercent || 0) >= 0 ? '+' : ''}
                              {(holding.pnlPercent || 0).toFixed(2)}%
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <div className="flex justify-end gap-1.5">
                              <button
                                onClick={() => handleEditClick(holding)}
                                className="p-1.5 rounded-lg text-muted hover:text-white hover:bg-white/5 transition-colors"
                                title="Edit holding"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => removeHolding(holding.coinId)}
                                className="p-1.5 rounded-lg text-muted hover:text-danger hover:bg-danger/10 transition-colors"
                                title="Remove holding"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>

            {/* Doughnut Allocation Chart */}
            <div>
              <Card hover={false} className="h-full flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-base mb-4">Allocation Breakdown</h3>
                </div>
                <div className="relative h-[240px] flex items-center justify-center">
                  {chartData && <Doughnut data={chartData} options={chartOptions} />}
                </div>
                <div className="text-center text-xs text-muted mt-4">
                  Holdings are revalued dynamically according to Binance websocket streams.
                </div>
              </Card>
            </div>
          </div>
        </>
      ) : (
        <Card hover={false} className="flex flex-col items-center justify-center text-center p-12 bg-surface/20">
          <div className="w-16 h-16 rounded-full bg-white/[0.02] border border-border/50 flex items-center justify-center mb-4 text-muted">
            <Wallet className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-lg mb-1">Your Portfolio is Empty</h3>
          <p className="text-muted text-sm max-w-sm mb-6">
            Add your current holdings to analyze your total assets, average purchase prices, and real-time profits.
          </p>
          <Button onClick={handleAddClick} variant="primary" icon={<Plus className="w-4 h-4" />}>
            Add First Asset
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
                <h3 className="font-bold text-lg">
                  {modalMode === 'add' ? 'Add Asset to Portfolio' : 'Edit Transaction Details'}
                </h3>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/5 transition-colors text-muted hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                {modalMode === 'add' ? (
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted">Search Asset</label>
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
                ) : (
                  <div>
                    <label className="text-xs font-semibold text-muted">Asset</label>
                    <div className="text-sm font-bold mt-1 bg-surface px-3 py-2 rounded-xl border border-border/50 text-muted">
                      {selectedCoinObj?.name || selectedCoinId}
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-muted">Amount</label>
                  <input
                    type="number"
                    step="any"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted">Avg. Buy Price (USD)</label>
                  <input
                    type="number"
                    step="any"
                    placeholder="0.00"
                    value={buyPrice}
                    onChange={(e) => setBuyPrice(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    required
                  />
                </div>

                <div className="pt-2 flex justify-end gap-3 border-t border-border/30 mt-6">
                  <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" disabled={!selectedCoinId || !amount || !buyPrice}>
                    {modalMode === 'add' ? 'Add' : 'Save Changes'}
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

export default PortfolioPage;
