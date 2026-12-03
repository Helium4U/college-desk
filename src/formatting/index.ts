/*
 * Formatting utilities for CollegeDesk.
 *
 * Financial amounts are stored in minor units (paise) as integers. Never use
 * floating-point arithmetic for money. These helpers format paise into rupees
 * for display only.
 */

export function formatRupees(paise: number | null | undefined): string {
  if (paise === null || paise === undefined) {
    return '₹0.00';
  }
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

export function formatAmount(paise: number | null | undefined): string {
  return formatRupees(paise);
}

export function paiseToRupees(paise: number | null | undefined): number {
  if (paise === null || paise === undefined) return 0;
  return paise / 100;
}

export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '-';
  try {
    return new Date(value).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '-';
  }
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '-';
  try {
    return new Date(value).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '-';
  }
}

export function formatTime(value: string | null | undefined): string {
  if (!value) return '-';
  try {
    const [hours, minutes] = value.split(':');
    return `${hours.padStart(2, '0')}:${minutes}`;
  } catch {
    return '-';
  }
}

export function formatPhone(value: string | null | undefined): string {
  if (!value) return '-';
  return value;
}

export function capitalize(value: string): string {
  if (!value) return '';
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function titleCase(value: string): string {
  if (!value) return '';
  return value
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

export function truncate(value: string, length: number): string {
  if (!value) return '';
  if (value.length <= length) return value;
  return value.slice(0, length).trimEnd() + '…';
}

export function amountInWords(paise: number): string {
  const rupees = Math.floor(paise / 100);
  const paisePart = paise % 100;
  const units = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  ];
  const teens = [
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const tens = [
    '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety',
  ];

  function convertThreeDigit(n: number): string {
    let out = '';
    const hundred = Math.floor(n / 100);
    const rest = n % 100;
    if (hundred > 0) {
      out += units[hundred] + ' Hundred';
    }
    if (rest >= 20) {
      if (out) out += ' ';
      out += tens[Math.floor(rest / 10)];
      const ones = rest % 10;
      if (ones > 0) out += ' ' + units[ones];
    } else if (rest >= 10) {
      if (out) out += ' ';
      out += teens[rest - 10];
    } else if (rest > 0) {
      if (out) out += ' ';
      out += units[rest];
    }
    return out;
  }

  if (rupees === 0) {
    return 'Zero Rupees';
  }

  const crore = Math.floor(rupees / 10000000);
  const lakh = Math.floor((rupees % 10000000) / 100000);
  const thousand = Math.floor((rupees % 100000) / 1000);
  const rest = rupees % 1000;

  let words = '';
  const add = (part: number, label: string) => {
    if (part > 0) {
      const converted = convertThreeDigit(part);
      if (converted) {
        if (words) words += ' ';
        words += converted + (label ? ' ' + label : '');
      }
    }
  };
  add(crore, 'Crore');
  add(lakh, 'Lakh');
  add(thousand, 'Thousand');
  add(rest, '');

  words = words.trim() + ' Rupees';
  if (paisePart > 0) {
    words += ' and ' + convertThreeDigit(paisePart) + ' Paise';
  }
  words += ' Only';
  return words;
}
