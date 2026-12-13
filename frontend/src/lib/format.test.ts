import { describe, it, expect } from 'vitest';
import { formatINR } from './format';

describe('formatINR', () => {
  it('formats whole numbers in Indian Rupee grouping', () => {
    expect(formatINR(1499)).toBe('₹1,499');
    expect(formatINR(125000)).toBe('₹1,25,000');
  });

  it('formats decimal amounts cleanly', () => {
    expect(formatINR(1299.5)).toBe('₹1,299.50');
  });

  it('handles string numbers and invalid values safely', () => {
    expect(formatINR('2499')).toBe('₹2,499');
    expect(formatINR('invalid')).toBe('₹0');
  });
});
