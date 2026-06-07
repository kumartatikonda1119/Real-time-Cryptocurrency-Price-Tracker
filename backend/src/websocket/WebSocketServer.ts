import { Server as HTTPServer } from 'http';
import WebSocket, { WebSocketServer as WSServer } from 'ws';
import { BinanceStream, NormalizedTicker } from './BinanceStream';
import { logger } from '../utils/logger';

export class WebSocketServer {
  private wss: WSServer;
  private binanceStream: BinanceStream;
  private clients: Set<WebSocket> = new Set();
  private latestTickers: Map<string, NormalizedTicker> = new Map();
  private broadcastThrottle: NodeJS.Timeout | null = null;
  private pendingUpdates: Map<string, NormalizedTicker> = new Map();

  constructor(server: HTTPServer) {
    this.wss = new WSServer({ server, path: '/ws' });
    this.binanceStream = new BinanceStream();
    this.init();
  }

  private init(): void {
    // Handle client connections
    this.wss.on('connection', (ws: WebSocket) => {
      this.clients.add(ws);
      logger.info(`Client connected. Total clients: ${this.clients.size}`);

      // Send connection confirmation
      ws.send(JSON.stringify({
        type: 'connected',
        data: 'Connected to CryptoVerse WebSocket',
      }));

      // Send latest tickers immediately to new client
      if (this.latestTickers.size > 0) {
        ws.send(JSON.stringify({
          type: 'ticker',
          data: Array.from(this.latestTickers.values()),
        }));
      }

      ws.on('message', (message: WebSocket.Data) => {
        try {
          const parsed = JSON.parse(message.toString());
          if (parsed.type === 'ping') {
            ws.send(JSON.stringify({ type: 'pong' }));
          }
        } catch {
          // Ignore invalid messages
        }
      });

      ws.on('close', () => {
        this.clients.delete(ws);
        logger.info(`Client disconnected. Total clients: ${this.clients.size}`);
      });

      ws.on('error', (error) => {
        logger.error('Client WebSocket error:', error.message);
        this.clients.delete(ws);
      });
    });

    // Handle Binance stream events
    this.binanceStream.on('ticker', (ticker: NormalizedTicker) => {
      this.latestTickers.set(ticker.symbol, ticker);
      this.pendingUpdates.set(ticker.symbol, ticker);
      this.scheduleBroadcast();
    });

    this.binanceStream.on('connected', () => {
      this.broadcast({
        type: 'status',
        data: 'Binance stream connected',
      });
    });

    this.binanceStream.on('disconnected', () => {
      this.broadcast({
        type: 'status',
        data: 'Binance stream reconnecting...',
      });
    });

    // Connect to Binance
    this.binanceStream.connect();
  }

  // Throttle broadcasts to max ~4 per second to prevent overwhelming clients
  private scheduleBroadcast(): void {
    if (this.broadcastThrottle) return;

    this.broadcastThrottle = setTimeout(() => {
      if (this.pendingUpdates.size > 0) {
        this.broadcast({
          type: 'ticker',
          data: Array.from(this.pendingUpdates.values()),
        });
        this.pendingUpdates.clear();
      }
      this.broadcastThrottle = null;
    }, 250);
  }

  private broadcast(message: object): void {
    const payload = JSON.stringify(message);
    this.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });
  }

  getLatestTickers(): NormalizedTicker[] {
    return Array.from(this.latestTickers.values());
  }

  shutdown(): void {
    this.binanceStream.disconnect();
    if (this.broadcastThrottle) {
      clearTimeout(this.broadcastThrottle);
    }
    this.clients.forEach((client) => {
      client.close(1000, 'Server shutting down');
    });
    this.wss.close();
    logger.info('WebSocket server shut down');
  }
}
