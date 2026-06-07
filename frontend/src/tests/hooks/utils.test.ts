import { describe, it, expect } from 'vitest';
import { formatCurrency, formatPercent, formatCompactNumber, coinIdToSymbol, cn } from '../../utils';

describe('Utility Functions', () => {
  describe('formatCurrency', () => {
    it('should format large numbers with 2 decimals', () => {
      expect(formatCurrency(65432.10)).toContain('65,432.10');
    });

    it('should format small numbers with more decimals', () => {
      const result = formatCurrency(0.00001234);
      expect(result).toContain('0.0000123');
    });

    it('should format compact values', () => {
      expect(formatCurrency(1500000000, true)).toBe('$1.50B');
      expect(formatCurrency(2500000, true)).toBe('$2.50M');
    });
  });

  describe('formatPercent', () => {
    it('should format positive percentages with + sign', () => {
      expect(formatPercent(5.43)).toBe('+5.43%');
    });

    it('should format negative percentages', () => {
      expect(formatPercent(-3.21)).toBe('-3.21%');
    });

    it('should format zero', () => {
      expect(formatPercent(0)).toBe('+0.00%');
    });
  });

  describe('formatCompactNumber', () => {
    it('should format trillions', () => {
      expect(formatCompactNumber(2840000000000)).toBe('2.84T');
    });

    it('should format billions', () => {
      expect(formatCompactNumber(94500000000)).toBe('94.50B');
    });

    it('should format millions', () => {
      expect(formatCompactNumber(1230000)).toBe('1.23M');
    });
  });

  describe('coinIdToSymbol', () => {
    it('should map bitcoin to btcusdt', () => {
      expect(coinIdToSymbol('bitcoin')).toBe('btcusdt');
    });

    it('should map ethereum to ethusdt', () => {
      expect(coinIdToSymbol('ethereum')).toBe('ethusdt');
    });

    it('should return empty string for unknown coins', () => {
      expect(coinIdToSymbol('unknown-coin')).toBe('');
    });
  });

  describe('cn', () => {
    it('should join class names', () => {
      expect(cn('a', 'b', 'c')).toBe('a b c');
    });

    it('should filter falsy values', () => {
      expect(cn('a', false, 'b', null, undefined, 'c')).toBe('a b c');
    });
  });
});
