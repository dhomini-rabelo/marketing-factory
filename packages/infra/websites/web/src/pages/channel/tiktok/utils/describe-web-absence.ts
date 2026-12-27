import type { TiktokRoundDetails } from '@/api/models/tiktok'
import { normalizeCompetitorName } from '@/layout/utils/competitor-analysis/normalize-competitor-name'

export const NOT_FOUND_IN_OPENED_PAGES = 'não achado nas páginas abertas'
export const NO_PAGE_OPENED = 'não coletado: nenhuma página aberta'

export function describeWebAbsence(round: Pick<TiktokRoundDetails, 'data'>, brand?: string): string {
  const opened = round.data.web.pages.filter((page) => page.opened)
  const wasRead = brand
    ? opened.some(
        (page) => page.competitor && normalizeCompetitorName(page.competitor) === normalizeCompetitorName(brand),
      )
    : opened.length > 0

  return wasRead ? NOT_FOUND_IN_OPENED_PAGES : NO_PAGE_OPENED
}
