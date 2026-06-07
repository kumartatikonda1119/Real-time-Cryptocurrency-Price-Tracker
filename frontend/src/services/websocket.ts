import { useCryptoStore } from '@/store/useCryptoStore';
import type { Ticker } from '@/types';

type ConnectionHandler = (status: 'connected' | 'connecting' | 'disconnected') => void;

class WebSocketClient {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 15;
  private baseDelay = 1000;
  private maxDelay = 30000;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  private pingInterval: ReturnType<typeof setInterval> | null = null;
  private shouldReconnect = true;
  private url: string;
  private onConnectionChange: ConnectionHandler;

  constructor(url: string, onConnectionChange: ConnectionHandler) {
    this.url = url;
    this.onConnectionChange = onConnectionChange;
  }

  connect(): void {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.onConnectionChange('connecting');

    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        this.reconnectAttempts = 0;
        this.onConnectionChange('connected');
        this.startPing();
      };

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          this.handleMessage(message);
        } catch {
          // Ignore parse errors
        }
      };

      this.ws.onclose = () => {
        this.onConnectionChange('disconnected');
        this.stopPing();
        if (this.shouldReconnect) {
          this.scheduleReconnect();
        }
      };

      this.ws.onerror = () => {
        this.onConnectionChange('disconnected');
      };
    } catch {
      this.onConnectionChange('disconnected');
      this.scheduleReconnect();
    }
  }

  private handleMessage(message: { type: string; data: unknown }): void {
    switch (message.type) {
      case 'ticker': {
        const tickers = message.data as Ticker[];
        if (Array.isArray(tickers)) {
          useCryptoStore.getState().updateTickers(tickers);
        }
        break;
      }
      case 'connected':
        break;
      case 'pong':
        break;
    }
  }

  private startPing(): void {
    this.stopPing();
    this.pingInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }));
      }
    }, 30000);
  }

  private stopPing(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) return;

    const delay = Math.min(
      this.baseDelay * Math.pow(2, this.reconnectAttempts),
      this.maxDelay
    );
    this.reconnectAttempts++;

    this.reconnectTimeout = setTimeout(() => {
      this.connect();
    }, delay);
  }

  disconnect(): void {
    this.shouldReconnect = false;
    this.stopPing();
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    if (this.ws) {
      this.ws.close(1000, 'Client disconnect');
      this.ws = null;
    }
  }
}

export default WebSocketClient;
