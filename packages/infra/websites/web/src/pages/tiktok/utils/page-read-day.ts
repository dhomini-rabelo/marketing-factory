import type { TiktokPagesStudy } from '@/api/models/tiktok-round-data'
import { readInstantSeconds, toBrazilDay } from '@/pages/tiktok/utils/post-dates'
import { findPageReadAt } from '@/pages/tiktok/utils/profile-reading'

export function findPageReadDay(pages: TiktokPagesStudy['pages'], item: number): number | null {
  const readAt = findPageReadAt(pages, item)

  return readAt === null ? null : toBrazilDay(readInstantSeconds(readAt))
}
