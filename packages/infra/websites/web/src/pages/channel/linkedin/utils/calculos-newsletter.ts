import type { NewsletterData, NewsletterEdition, NewsletterStatus } from '@/api/models/linkedin-competitor'
import { NOT_SHOWN } from '@/pages/channel/linkedin/utils/calculos'

export const NOT_COLLECTED_NEWSLETTER = 'não coletada'

export const NEWSLETTER_STATUS_LABELS: Record<NewsletterStatus, string> = {
  has: 'sim',
  none: 'não',
  not_seen: 'não apareceu',
}

export function sortEditions(editions: NewsletterEdition[]): NewsletterEdition[] {
  const dated = editions.filter((edition) => edition.publishedAt !== null)
  const undated = editions.filter((edition) => edition.publishedAt === null)
  const byDateDescending = dated.sort((first, second) => (second.publishedAt ?? '').localeCompare(first.publishedAt ?? ''))
  return [...byDateDescending, ...undated]
}

export function describeNewsletterStatus(newsletter: NewsletterData | undefined): string {
  return newsletter ? NEWSLETTER_STATUS_LABELS[newsletter.status] : NOT_COLLECTED_NEWSLETTER
}

export function describeNewsletterFrequency(newsletter: NewsletterData | undefined): string {
  if (!newsletter || newsletter.status !== 'has') return '—'
  return newsletter.items[0]?.frequency ?? NOT_SHOWN
}
