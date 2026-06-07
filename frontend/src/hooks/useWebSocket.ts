import { useEffect, useRef } from 'react';
import WebSocketClient from '@/services/websocket';
import { useCryptoStore } from '@/store/useCryptoStore';

export const useWebSocket = () => {
  const wsRef = useRef<WebSocketClient | null>(null);
  const setConnectionStatus = useCryptoStore((s) => s.setConnectionStatus);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/ws`;

    const client = new WebSocketClient(wsUrl, setConnectionStatus);
    wsRef.current = client;
    client.connect();

    return () => {
      client.disconnect();
      wsRef.current = null;
    };
  }, [setConnectionStatus]);

  return wsRef;
};
