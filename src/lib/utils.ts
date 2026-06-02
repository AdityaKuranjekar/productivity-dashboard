import { format } from 'date-fns';

/**
 * Get today's date in YYYY-MM-DD format
 */
export function getTodayDateString(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

/**
 * Calculate the total hours for a given entry
 */
export function getTotalHours(entry: any): number {
  if (!entry) return 0;
  return (
    (entry.pmHours || 0) +
    (entry.leetcodeHours || 0) +
    (entry.projectHours || 0) +
    (entry.marketingHours || 0)
  );
}

/**
 * Formats a number to 1 decimal place if it has decimals, otherwise no decimals
 */
export function formatHours(hours: number): string {
  return Number.isInteger(hours) ? hours.toString() : hours.toFixed(1);
}

/**
 * Basic class utility combining
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
