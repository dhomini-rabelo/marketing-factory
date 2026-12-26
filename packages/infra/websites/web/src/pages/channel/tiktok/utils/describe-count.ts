import type { TallyRow } from '@/pages/channel/tiktok/utils/tally-sheets'

export function pluralize(count: number, word: string): string {
  return `${count} ${count === 1 ? word : `${word}s`}`
}

export function describeCount(row: TallyRow, total: number): string {
  return `${row.count} de ${total} (${pluralize(row.adCount, 'anúncio')}, ${pluralize(row.videoCount, 'vídeo')})`
}
