import { describe, expect, it } from 'vitest';
import {
  amountInWords,
  capitalize,
  formatDate,
  formatDateTime,
  formatRupees,
  formatTime,
  paiseToRupees,
  rupeesToPaise,
  titleCase,
  truncate,
} from '@/formatting';

describe('money formatting', () => {
  it('formats paise as Indian rupees with two decimals', () => {
    const formatted = formatRupees(123456);
    expect(formatted).toContain('1,234.56');
    expect(formatted).toContain('₹');
  });

  it('treats missing amounts as zero', () => {
    expect(formatRupees(null)).toContain('0.00');
    expect(formatRupees(undefined)).toContain('0.00');
  });

  it('converts between paise and rupees without floating point drift', () => {
    expect(paiseToRupees(1999)).toBe(19.99);
    expect(rupeesToPaise(19.99)).toBe(1999);
    expect(rupeesToPaise(0.1 + 0.2)).toBe(30);
    expect(paiseToRupees(null)).toBe(0);
  });

  it('spells amounts in words for receipts', () => {
    expect(amountInWords(0)).toBe('Zero Rupees');
    expect(amountInWords(100)).toBe('One Rupees Only');
    expect(amountInWords(123456)).toBe(
      'One Thousand Two Hundred Thirty Four Rupees and Fifty Six Paise Only',
    );
    expect(amountInWords(10000000)).toBe('One Lakh Rupees Only');
    expect(amountInWords(1000000000)).toBe('One Crore Rupees Only');
  });
});

describe('date and time formatting', () => {
  it('returns a placeholder for empty values', () => {
    expect(formatDate(null)).toBe('-');
    expect(formatDateTime('')).toBe('-');
    expect(formatTime(undefined)).toBe('-');
  });

  it('formats a valid date', () => {
    const value = formatDate('2025-06-15T00:00:00.000Z');
    expect(value).toMatch(/2025/);
    expect(value).not.toBe('-');
  });

  it('pads single-digit hours in times', () => {
    expect(formatTime('9:05')).toBe('09:05');
    expect(formatTime('14:30')).toBe('14:30');
  });
});

describe('text helpers', () => {
  it('capitalises and title-cases text', () => {
    expect(capitalize('student')).toBe('Student');
    expect(capitalize('')).toBe('');
    expect(titleCase('head_of_department')).toBe('Head Of Department');
    expect(titleCase('fee  structure')).toBe('Fee Structure');
  });

  it('truncates long strings with an ellipsis', () => {
    expect(truncate('abcdef', 10)).toBe('abcdef');
    expect(truncate('abcdef', 3)).toBe('abc…');
    expect(truncate('', 3)).toBe('');
  });
});
