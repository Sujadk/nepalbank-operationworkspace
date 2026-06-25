import { v4 as uuidv4 } from 'uuid'

/**
 * Generate a unique UUID v4 string.
 * Used as the primary key for all data entities.
 */
export function generateId(): string {
  return uuidv4()
}

/**
 * Generate a URL-safe slug from a title string.
 * Used for human-readable file names when needed.
 */
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60)
}

/**
 * Generate a timestamp-based prefix for sorting.
 * Format: YYYYMMDD-HHMMSS
 */
export function timestampPrefix(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return [
    now.getFullYear(),
    pad(now.getMonth() + 1),
    pad(now.getDate()),
    '-',
    pad(now.getHours()),
    pad(now.getMinutes()),
    pad(now.getSeconds()),
  ].join('')
}
