import WebSocket from 'ws';
import { EventEmitter } from 'events';
import { config } from '../config';
import { logger } from '../utils/logger';

interface BinanceTicker {
  e: string;    // event type
  s: string;    // symbol
  c: string;    // close price
  o: string;    // open price
  h: string;    // high
  l: string;    // low
  v: string;    // base volume
  q: string;    // quote volume
  P: string;    // price change percent
  p: string;    // price change
}

export interface NormalizedTicker {
  symbol: string;
  price: number;
  change24h: number;
  changePercent24h: number;
  high24h: number;
  low24h: number;
  volume: number;
  quoteVolume: number;
  lastUpdate: number;
}

const TRADING_PAIRS = [
  'btcusdt', 'ethusdt', 'bnbusdt', 'solusdt', 'xrpusdt',
  'adausdt', 'dotusdt', 'avaxusdt', 'dogeusdt', 'shibusdt',
  'maticusdt', 'linkusdt', 'uniusdt', 'ltcusdt', 'atomusdt',
  'nearusdt', 'bchusdt', 'aptusdt', 'filusdt', 'arbusdt',
  'opusdt', 'mkrusdt', 'aaveusdt', 'grtusdt', 'injusdt',
  'suiusdt', 'seiusdt', 'tiausdt', 'jupusdt', 'wifusdt',
];

export class BinanceStream extends EventEmitter {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 20;
  private baseDelay = 1000;
  private maxDelay = 30000;
  private pingInterval: NodeJS.Timeout | null = null;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private isConnecting = false;
  private shouldReconnect = true;

  constructor() {
    super();
    this.setMaxListeners(100);
  }

  connect(): void {
    if (this.isConnecting || (this.ws && this.ws.readyState === WebSocket.OPEN)) {
      return;
    }

    this.isConnecting = true;
    const streams = TRADING_PAIRS.map((p) => `${p}@ticker`).join('/');
    const url = `${config.binanceWsUrl}/stream?streams=${streams}`;

    logger.info('Connecting to Binance WebSocket...');

    try {
      this.ws = new WebSocket(url);

      this.ws.on('open', () => {
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        logger.info('Binance WebSocket connected');
        this.emit('connected');
        this.startPingInterval();
      });

      this.ws.on('message', (data: WebSocket.Data) => {
        try {
          const parsed = JSON.parse(data.toString());
          if (parsed.data && parsed.data.e === '24hrTicker') {
            const ticker = this.normalizeTicker(parsed.data);
            this.emit('ticker', ticker);
          }
        } catch (error) {
          logger.error('Failed to parse Binance message:', error);
        }
      });

      this.ws.on('error', (error) => {
        this.isConnecting = false;
        logger.error('Binance WebSocket error:', error.message);
        this.emit('error', error);
      });

      this.ws.on('close', (code, reason) => {
        this.isConnecting = false;
        this.stopPingInterval();
        logger.warn(`Binance WebSocket closed: ${code} - ${reason || 'No reason'}`);
        this.emit('disconnected');

        if (this.shouldReconnect) {
          this.scheduleReconnect();
        }
      });

      this.ws.on('pong', () => {
        // Connection alive
      });
    } catch (error) {
      this.isConnecting = false;
      logger.error('Failed to create Binance WebSocket:', error);
      this.scheduleReconnect();
    }
  }

  private normalizeTicker(data: BinanceTicker): NormalizedTicker {
    return {
      symbol: data.s.toLowerCase(),
      price: parseFloat(data.c),
      change24h: parseFloat(data.p),
      changePercent24h: parseFloat(data.P),
      high24h: parseFloat(data.h),
      low24h: parseFloat(data.l),
      volume: parseFloat(data.v),
      quoteVolume: parseFloat(data.q),
      lastUpdate: Date.now(),
    };
  }

  private startPingInterval(): void {
    this.stopPingInterval();
    this.pingInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.ping();
      }
    }, 30000);
  }

  private stopPingInterval(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      logger.error('Max reconnect attempts reached. Giving up.');
      this.emit('maxReconnectsReached');
      return;
    }

    const delay = Math.min(
      this.baseDelay * Math.pow(2, this.reconnectAttempts),
      this.maxDelay
    );
    this.reconnectAttempts++;
    logger.info(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

    this.reconnectTimeout = setTimeout(() => {
      this.connect();
    }, delay);
  }

  disconnect(): void {
    this.shouldReconnect = false;
    this.stopPingInterval();
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    if (this.ws) {
      this.ws.close(1000, 'Client disconnect');
      this.ws = null;
    }
    this.removeAllListeners();
    logger.info('Binance WebSocket disconnected');
  }
}
