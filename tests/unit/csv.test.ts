import { describe, expect, it } from 'vitest';
import { escapeCsvValue, rowsToCsv } from '@/utils/csv';

describe('escapeCsvValue', () => {
  it('returns empty string for null and undefined', () => {
    expect(escapeCsvValue(null)).toBe('');
    expect(escapeCsvValue(undefined)).toBe('');
  });

  it('leaves simple values untouched', () => {
    expect(escapeCsvValue('Anita')).toBe('Anita');
    expect(escapeCsvValue(42)).toBe('42');
    expect(escapeCsvValue(false)).toBe('false');
  });

  it('quotes values containing commas, quotes, or newlines', () => {
    expect(escapeCsvValue('Sharma, Anita')).toBe('"Sharma, Anita"');
    expect(escapeCsvValue('He said "hi"')).toBe('"He said ""hi"""');
    expect(escapeCsvValue('line1\nline2')).toBe('"line1\nline2"');
    expect(escapeCsvValue('crlf\r\n')).toBe('"crlf\r\n"');
  });
});

describe('rowsToCsv', () => {
  it('builds a header line followed by rows', () => {
    const csv = rowsToCsv(['Name', 'Amount'], [['Anita', 1000], ['Ravi, K', 2500]]);
    expect(csv.split('\n')).toEqual([
      'Name,Amount',
      'Anita,1000',
      '"Ravi, K",2500',
    ]);
  });

  it('handles an empty row set', () => {
    expect(rowsToCsv(['A', 'B'], [])).toBe('A,B\n');
  });
});
