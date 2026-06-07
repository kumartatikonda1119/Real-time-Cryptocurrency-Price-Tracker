export function formatCurrency(value: number, compact = false): string {
  if (compact) {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
  }
  if (value >= 1) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }
  // For small prices (e.g., SHIB), show more decimals
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  }).format(value);
}

export function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatCompactNumber(value: number): string {
  if (value >= 1e12) return `${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(1)}K`;
  return value.toFixed(2);
}

export function coinIdToSymbol(coinId: string): string {
  const map: Record<string, string> = {
    bitcoin: 'btcusdt', ethereum: 'ethusdt', binancecoin: 'bnbusdt',
    solana: 'solusdt', ripple: 'xrpusdt', cardano: 'adausdt',
    polkadot: 'dotusdt', 'avalanche-2': 'avaxusdt', dogecoin: 'dogeusdt',
    'shiba-inu': 'shibusdt', 'matic-network': 'maticusdt', chainlink: 'linkusdt',
    uniswap: 'uniusdt', litecoin: 'ltcusdt', cosmos: 'atomusdt',
    'near': 'nearusdt', 'bitcoin-cash': 'bchusdt', aptos: 'aptusdt',
    filecoin: 'filusdt', arbitrum: 'arbusdt', optimism: 'opusdt',
    maker: 'mkrusdt', aave: 'aaveusdt', 'the-graph': 'grtusdt',
    injective: 'injusdt', sui: 'suiusdt', sei: 'seiusdt',
    celestia: 'tiausdt', jupiter: 'jupusdt', 'dogwifcoin': 'wifusdt',
  };
  return map[coinId] || '';
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
