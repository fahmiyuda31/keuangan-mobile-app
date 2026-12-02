import { formatCurrency } from '@/utils';

const normalize = (s: string) => s.replace(/\s/g, ' ').trim();

describe('formatCurrency', () => {
  it('formats IDR with thousands separators without decimals', () => {
    expect(normalize(formatCurrency(1234567))).toBe('Rp 1.234.567');
  });

  it('formats zero', () => {
    expect(normalize(formatCurrency(0))).toBe('Rp 0');
  });
});
