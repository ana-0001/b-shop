// ============================================================
// @b-shop/utils — Format Helpers
// ============================================================

/**
 * Format currency amount
 * @example formatCurrency(1250.5, 'en-US') → "$1,250.50"
 * @example formatCurrency(1250.5, 'ar-EG') → "١٬٢٥٠٫٥٠ ج.م"
 */
export function formatCurrency(amount: number, locale = 'en-US', currency = 'USD'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format a date string or Date object
 * @example formatDate('2025-01-15', 'en-US') → "Jan 15, 2025"
 * @example formatDate('2025-01-15', 'ar-EG') → "١٥ يناير ٢٠٢٥"
 */
export function formatDate(date: string | Date, locale = 'en-US'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(d);
}

/**
 * Format a date with time
 * @example formatDateTime('2025-01-15T10:30:00', 'en-US') → "Jan 15, 2025, 10:30 AM"
 */
export function formatDateTime(date: string | Date, locale = 'en-US'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

/**
 * Format a relative time (e.g., "2 minutes ago")
 * @example formatRelativeTime('2025-01-15T10:30:00', 'en') → "2 minutes ago"
 */
export function formatRelativeTime(date: string | Date, locale = 'en'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffWeek = Math.floor(diffDay / 7);
  const diffMonth = Math.floor(diffDay / 30);
  const diffYear = Math.floor(diffDay / 365);

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  if (diffSec < 60) return rtf.format(-diffSec, 'second');
  if (diffMin < 60) return rtf.format(-diffMin, 'minute');
  if (diffHour < 24) return rtf.format(-diffHour, 'hour');
  if (diffDay < 7) return rtf.format(-diffDay, 'day');
  if (diffWeek < 4) return rtf.format(-diffWeek, 'week');
  if (diffMonth < 12) return rtf.format(-diffMonth, 'month');
  return rtf.format(-diffYear, 'year');
}

/**
 * Format order ID for display
 * @example formatOrderId('550e8400-e29b-41d4-a716-446655440000') → "ORD-550e84"
 */
export function formatOrderId(id: string): string {
  return `ORD-${id.slice(0, 6).toUpperCase()}`;
}

/**
 * Format a number with K/M suffixes
 * @example formatCompactNumber(1500) → "1.5K"
 * @example formatCompactNumber(2500000) → "2.5M"
 */
export function formatCompactNumber(num: number, locale = 'en-US'): string {
  return new Intl.NumberFormat(locale, {
    notation: 'compact',
    compactDisplay: 'short',
    maximumFractionDigits: 1,
  }).format(num);
}

/**
 * Truncate text with ellipsis
 * @example truncateText('Hello World', 5) → "Hello..."
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '...';
}

/**
 * Capitalize first letter
 */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Format percentage
 * @example formatPercentage(85.5) → "85.5%"
 */
export function formatPercentage(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}
