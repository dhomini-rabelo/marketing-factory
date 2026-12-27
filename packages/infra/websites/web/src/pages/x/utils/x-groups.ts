import type { XCompetitor, XIndicators } from '@/api/models/x'
import { XLinkPlacement, type XPost, XPostSource } from '@/api/models/x-competitor'
import { XIndicatorNote } from '@/api/models/x-indicators'
import { buildXCompetitorKey } from './x-competitor-keys'
import {
  X_CTA_LABELS,
  X_DESTINATION_LABELS,
  X_DURATION_LABELS,
  X_FORMAT_LABELS,
  X_OPENING_LABELS,
} from './x-labels'

export enum XGroupCut {
  OPENING = 'opening',
  FORMAT = 'format',
  THEME = 'theme',
  CTA_TYPE = 'ctaType',
  DURATION = 'duration',
  DESTINATION = 'destination',
}

export const X_GROUP_CUTS: Record<XGroupCut, { label: string; values: Record<string, string> }> = {
  [XGroupCut.OPENING]: { label: 'Abertura', values: X_OPENING_LABELS },
  [XGroupCut.FORMAT]: { label: 'Formato', values: X_FORMAT_LABELS },
  [XGroupCut.THEME]: { label: 'Tema', values: {} },
  [XGroupCut.CTA_TYPE]: { label: 'Chamada', values: X_CTA_LABELS },
  [XGroupCut.DURATION]: { label: 'Duração', values: X_DURATION_LABELS },
  [XGroupCut.DESTINATION]: { label: 'Destino do link', values: X_DESTINATION_LABELS },
}

export const X_GROUP_COLUMNS = [
  { measure: 'yield', label: 'Rendimento' },
  { measure: 'medianInteractions', label: 'Interações (mediana)' },
  { measure: 'posts', label: 'Posts' },
  { measure: 'share', label: 'Fatia nos recentes' },
  { measure: 'bestPresence', label: 'Entre os mais fortes de 12 meses' },
  { measure: 'bookmarks', label: 'Salvos (mediana)' },
]

const TOP_SHARE_GROUPS = 2
const MINIMUM_YIELD_SCALE = 2
const SHORT_VIDEO_SECONDS = 30
const MEDIUM_VIDEO_SECONDS = 60
const SOURCE_ORDER: Record<XPostSource, number> = {
  [XPostSource.RECENT]: 0,
  [XPostSource.SEARCH]: 1,
  [XPostSource.PINNED]: 2,
}
const FOCUSED_CUT_PATTERN = /^indicator:competitor\/([^/]+)\/group\/([^/]+)\//

export type XGroupRow = {
  value: string
  label: string
  keyPrefix: string
  isOftenAndWeak: boolean
  yieldValue: number | null
  isHighlightable: boolean
  posts: XPost[]
}

export function getXYieldScale(rows: XGroupRow[]): number {
  return Math.max(MINIMUM_YIELD_SCALE, ...rows.map((row) => row.yieldValue ?? 0))
}

export function findXFocusedCut(
  focusKey: string | null,
  competitorName: string,
): XGroupCut | null {
  const [, name, type] = FOCUSED_CUT_PATTERN.exec(focusKey ?? '') ?? []

  if (name !== encodeURIComponent(competitorName)) {
    return null
  }

  if (type === 'placement') {
    return XGroupCut.DESTINATION
  }

  return Object.values(XGroupCut).find((cut) => cut === type) ?? null
}

export function listXGroupRows(
  competitor: XCompetitor,
  cut: XGroupCut,
  indicators: XIndicators,
): XGroupRow[] {
  const prefix = buildXCompetitorKey(competitor.name, `group/${cut}/`)
  const findIndicator = (key: string) => indicators.indicators.find((item) => item.key === key)
  const rows = indicators.indicators
    .filter((item) => item.key.startsWith(prefix) && item.key.endsWith('/posts'))
    .map((item) => {
      const keyPrefix = item.key.slice(0, -'/posts'.length)
      const value = decodeURIComponent(keyPrefix.slice(prefix.length))

      return {
        value,
        keyPrefix,
        share: findIndicator(`${keyPrefix}/share`)?.value ?? 0,
        yielded: findIndicator(`${keyPrefix}/yield`),
      }
    })
    .sort((first, second) => second.share - first.share || first.value.localeCompare(second.value))

  return rows.map(({ value, keyPrefix, share, yielded }, index) => ({
    value,
    keyPrefix,
    label: X_GROUP_CUTS[cut].values[value] ?? value,
    isOftenAndWeak:
      index < TOP_SHARE_GROUPS &&
      share > 0 &&
      typeof yielded?.value === 'number' &&
      yielded.value < 1 &&
      yielded.note !== XIndicatorNote.FEW_POSTS,
    yieldValue: typeof yielded?.value === 'number' ? yielded.value : null,
    isHighlightable: yielded?.note !== XIndicatorNote.FEW_POSTS,
    posts: listXGroupPosts(competitor.posts, cut, value),
  }))
}

export function listXOffers(posts: XPost[]): { offer: string; posts: XPost[] }[] {
  const offers = new Map<string, { offer: string; posts: XPost[] }>()

  for (const post of sortXGroupPosts(posts)) {
    const names = post.links.flatMap((link) => link.offer?.trim() || [])
    const cited = new Map(names.map((name) => [normalizeXGroupValue(name), name]))

    for (const [key, name] of cited) {
      const current = offers.get(key) ?? { offer: name, posts: [] }
      offers.set(key, { ...current, posts: [...current.posts, post] })
    }
  }

  return [...offers.values()]
}

export function listXOpenedPosts(posts: XPost[]): XPost[] {
  return posts.filter((post) => post.opened && !post.isRepost)
}

export function countXPlacement(posts: XPost[], placement: XLinkPlacement): number {
  return listXOpenedPosts(posts).filter((post) =>
    post.links.some((link) => link.placement === placement),
  ).length
}

function listXGroupPosts(posts: XPost[], cut: XGroupCut, value: string): XPost[] {
  const wanted = normalizeXGroupValue(value)

  return sortXGroupPosts(posts).filter((post) =>
    classifyXPost(post, cut).some((item) => normalizeXGroupValue(item) === wanted),
  )
}

function sortXGroupPosts(posts: XPost[]): XPost[] {
  return posts
    .filter((post) => !post.isRepost)
    .sort(
      (first, second) =>
        SOURCE_ORDER[first.source] - SOURCE_ORDER[second.source] ||
        second.publishedAt.localeCompare(first.publishedAt),
    )
}

function classifyXPost(post: XPost, cut: XGroupCut): string[] {
  const classifiers: Record<XGroupCut, () => string[]> = {
    [XGroupCut.OPENING]: () => [post.opening],
    [XGroupCut.FORMAT]: () => [post.format],
    [XGroupCut.CTA_TYPE]: () => [post.ctaType],
    [XGroupCut.THEME]: () => (post.theme === null ? [] : [post.theme]),
    [XGroupCut.DURATION]: () => classifyXDuration(post.videoDurationSeconds),
    [XGroupCut.DESTINATION]: () => classifyXDestination(post),
  }

  return classifiers[cut]()
}

function classifyXDuration(seconds: number | null): string[] {
  if (seconds === null) {
    return []
  }

  if (seconds <= SHORT_VIDEO_SECONDS) {
    return ['up_to_30']
  }

  return [seconds <= MEDIUM_VIDEO_SECONDS ? '31_to_60' : 'over_60']
}

function classifyXDestination(post: XPost): string[] {
  const links = post.links.filter((link) => link.placement === XLinkPlacement.POST)

  return links.length === 0 ? ['none'] : links.flatMap((link) => link.destination ?? [])
}

function normalizeXGroupValue(value: string): string {
  return value.trim().toLowerCase()
}
