import type { Competitor } from '@/api/models/competitor'
import {
  TiktokBrandStatus,
  type TiktokBrandOnTikTok,
  type TiktokCompetitorsStudy,
  type TiktokWebPage,
} from '@/api/models/tiktok-round-data'
import { normalizeCompetitorName } from '@/layout/utils/competitor-analysis/normalize-competitor-name'

export const NOT_FOUND_IN_PAGES = 'não achado nas páginas abertas'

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

  return `${NOT_FOUND_IN_PAGES}: ${groups.join(', ')}.`
}

export function findTiktokEntry(
  entries: TiktokBrandOnTikTok[],
  pages: TiktokWebPage[],
  brand: string,
): TiktokBrandOnTikTok {
  const entry = entries.find((candidate) => isSameBrand(candidate.brand, brand))

  if (entry) return entry

  return {
    brand,
    status: TiktokBrandStatus.NOT_FOUND,
    address: { missing: `procurado, ${NOT_FOUND_IN_PAGES}` },
    whatItDoes: null,
    numbers: null,
    declaredBy: null,
    searchedIn: describeSearchedPages(pages, brand),
    evidences: [],
  }
}
