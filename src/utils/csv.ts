/*
 * CSV export utility with correct escaping (RFC 4180).
 */

export function escapeCsvValue(value: unknown): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  // Escape quotes by doubling them, and wrap in quotes if the value contains
  // a comma, quote, newline, or carriage return.
  if (/[",\n\r]/.test(str)) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

export function rowsToCsv(headers: string[], rows: unknown[][]): string {
  const headerLine = headers.map(escapeCsvValue).join(',');
  const body = rows.map((row) => row.map(escapeCsvValue).join(',')).join('\n');
  return headerLine + '\n' + body;
}

export function downloadCsv(filename: string, headers: string[], rows: unknown[][]): void {
  const csv = rowsToCsv(headers, rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : filename + '.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
