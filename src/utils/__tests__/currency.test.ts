import { formatCurrency } from '@/utils';

describe('formatCurrency', () => {
  it('formats positive rupiah without a sign before the symbol', () => {
    expect(formatCurrency(10000)).toBe('Rp 10.000');
  });

  it('places the minus sign before the digits, not before "Rp"', () => {
    expect(formatCurrency(-10000)).toBe('Rp -10.000');
  });

  it('formats zero without a sign', () => {
    expect(formatCurrency(0)).toBe('Rp 0');
  });

  it('keeps the thousands separator for negative values', () => {
    expect(formatCurrency(-1250000)).toBe('Rp -1.250.000');
  });
});
