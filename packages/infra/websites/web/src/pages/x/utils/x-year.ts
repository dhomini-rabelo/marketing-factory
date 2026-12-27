import type { XCompetitor, XIndicators } from '@/api/models/x'
import {
  type XCoverage,
  XCoverageStatus,
  XOpening,
  type XPost,
} from '@/api/models/x-competitor'
import { buildXCompetitorKey } from './x-competitor-keys'
import { buildXIndicatorFocusKey } from './x-focus-key'
import { X_OPENING_LABELS } from './x-labels'

export const X_TOP_PER_QUARTER = 3

export const X_COVERAGE_LABELS: Partial<Record<XCoverageStatus, string>> = {
  [XCoverageStatus.CONFIRMED_EMPTY]: 'Procurado nas duas abas: nenhum post',
  [XCoverageStatus.UNAVAILABLE]: 'Não deu para procurar',
  [XCoverageStatus.INTERRUPTED]: 'A busca parou antes do fim',
  [XCoverageStatus.NOT_STARTED]: 'Ainda não procurado',
}

const MINIMUM_REPEATED_QUARTERS = 2
const REPEAT_PATTERN = /^(opening|theme)\/([^/]+)\/quarters$/

export type XQuarterPosts = {
  top: XPost[]
  hasHiddenInteractions: boolean
}

export type XYearRepeat = {
  key: string
  label: string
  quarters: number
  sample: number
}

export function isXYearNotSearched(coverage: XCoverage[]): boolean {
  return coverage.every((item) => item.status === XCoverageStatus.NOT_STARTED)
}

export function hasXQuarterPosts(competitorName: string, indicators: XIndicators): boolean {
  return indicators.posts.some(
    (item) => item.competitor === competitorName && item.quarter !== null,
  )
}

export function listXQuarterPosts(
  competitor: XCompetitor,
  quarter: number,
  indicators: XIndicators,
): XQuarterPosts {
  const inQuarter = indicators.posts.filter(
    (item) => item.competitor === competitor.name && item.quarter === quarter,
  )
  const top = inQuarter
    .flatMap((item) =>
      item.quarterRank !== null && item.quarterRank <= X_TOP_PER_QUARTER
        ? [{ url: item.url, rank: item.quarterRank }]
        : [],
    )
    .sort((first, second) => first.rank - second.rank)
    .flatMap(({ url }) => competitor.posts.filter((post) => post.url === url))

  return { top, hasHiddenInteractions: inQuarter.some((item) => item.interactions === null) }
}

export function listXYearRepeats(
  competitorName: string,
  indicators: XIndicators,
  focusKey: string | null,
): XYearRepeat[] {
  const prefix = buildXCompetitorKey(competitorName, 'year/')

  return indicators.indicators
    .flatMap(({ key, value, sample }) => {
      const [, attribute, encoded] =
        (key.startsWith(prefix) && REPEAT_PATTERN.exec(key.slice(prefix.length))) || []
      const isShown =
        (value ?? 0) >= MINIMUM_REPEATED_QUARTERS || focusKey === buildXIndicatorFocusKey(key)

      if (!encoded || !isShown) {
        return []
      }

      const name = decodeURIComponent(encoded)
      const label = attribute === 'opening' ? (X_OPENING_LABELS[name as XOpening] ?? name) : name

      return [{ key, label, quarters: value ?? 0, sample }]
    })
    .sort((first, second) => second.quarters - first.quarters)
}
