import { formatDecimal } from '@/pages/search-performance/utils/format-snapshot-values'

export function formatDayMonth(isoDate: string): string {
  return isoDate.split('-').reverse().slice(0, 2).join('/')
}

const BYTES_PER_KILOBYTE = 1024

export function formatKilobytes(bytes: number): string {
  return `${formatDecimal(bytes / BYTES_PER_KILOBYTE)} KB`
}
