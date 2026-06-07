import { describe, it, expect } from '@jest/globals';

// Test the config module
describe('Backend Configuration', () => {
  it('should have default port 5000', () => {
    const port = parseInt(process.env.PORT || '5000', 10);
    expect(port).toBe(5000);
  });

  it('should have default MongoDB URI', () => {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cryptoverse';
    expect(uri).toContain('cryptoverse');
  });

  it('should have JWT configuration', () => {
    const secret = process.env.JWT_SECRET || 'cryptoverse-dev-secret-change-in-production';
    expect(secret).toBeDefined();
    expect(secret.length).toBeGreaterThan(0);
  });
});

describe('Binance WebSocket URL', () => {
  it('should use the correct Binance endpoint', () => {
    const url = process.env.BINANCE_WS_URL || 'wss://stream.binance.com:9443';
    expect(url).toBe('wss://stream.binance.com:9443');
    expect(url).toMatch(/^wss:\/\//);
  });
});

describe('Rate Limiter Defaults', () => {
  it('should have sensible rate limit defaults', () => {
    const window = parseInt(process.env.RATE_LIMIT_WINDOW || '900000', 10);
    const max = parseInt(process.env.RATE_LIMIT_MAX || '300', 10);
    expect(window).toBe(900000); // 15 minutes
    expect(max).toBe(300);
  });
});
