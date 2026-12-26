import type { Competitor } from '@/api/models/competitor'
import type { TiktokRoundDetails } from '@/api/models/tiktok'
import {
  TiktokBrandStatus,
  type TiktokBrandOnTikTok,
  type TiktokCompetitorsStudy,
  type TiktokWebPage,
} from '@/api/models/tiktok-round-data'
import { normalizeCompetitorName } from '@/layout/utils/competitor-analysis/normalize-competitor-name'
import { describeWebAbsence, NOT_FOUND_IN_OPENED_PAGES } from '@/pages/channel/tiktok/utils/describe-web-absence'

export function isSameBrand(first: string, second: string): boolean {
  return normalizeCompetitorName(first) === normalizeCompetitorName(second)
}

export function listBrands(competitors: Competitor[], study: TiktokCompetitorsStudy): string[] {
  const names = [
    ...competitors.filter((competitor) => !competitor.incorrect).map((competitor) => competitor.name),
    ...study.sheets.map((sheet) => sheet.name),
    ...study.onTikTok.map((entry) => entry.brand),
    ...study.brazil.map((row) => row.name),
    ...study.ads.map((ad) => ad.advertiser),
  ]

  return names.filter((name, index) => names.findIndex((other) => isSameBrand(other, name)) === index)
}

export function describeSearchedPages(pages: TiktokWebPage[], brand: string): string {
  const opened = pages.filter((page) => page.opened && page.competitor && isSameBrand(page.competitor, brand))

  return opened.map((page) => page.url).join(', ') || 'nenhuma página aberta para esta marca'
}

export function describeOpenedPages(pages: TiktokWebPage[]): string {
  const brands = pages.flatMap((page) => (page.opened && page.competitor ? [page.competitor] : []))
  const distinct = brands.filter((name, index) => brands.findIndex((other) => isSameBrand(other, name)) === index)

  if (distinct.length === 0) return 'nenhuma página de concorrente foi aberta'

  const groups = distinct.map((brand) => `${brand} (${describeSearchedPages(pages, brand)})`)

  return `${NOT_FOUND_IN_OPENED_PAGES}: ${groups.join(', ')}.`
}

export function describeEntryAbsence(
  entries: TiktokBrandOnTikTok[],
  round: Pick<TiktokRoundDetails, 'data'>,
  brand: string,
): string {
  const isRecorded = entries.some((entry) => isSameBrand(entry.brand, brand))

  return describeWebAbsence(round, isRecorded ? undefined : brand)
}

export function findTiktokEntry(
  entries: TiktokBrandOnTikTok[],
  round: Pick<TiktokRoundDetails, 'data'>,
  brand: string,
): TiktokBrandOnTikTok {
  const entry = entries.find((candidate) => isSameBrand(candidate.brand, brand))

  if (entry) return entry

  const absence = describeEntryAbsence(entries, round, brand)

  return {
    brand,
    status: TiktokBrandStatus.NOT_FOUND,
    address: { missing: absence === NOT_FOUND_IN_OPENED_PAGES ? `procurado, ${absence}` : absence },
    whatItDoes: null,
    numbers: null,
    declaredBy: null,
    searchedIn: describeSearchedPages(round.data.web.pages, brand),
    evidences: [],
  }
}
