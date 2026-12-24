import type { XPostIndicator } from '@/api/models/x-indicators'
import { type XPost, XPostSource } from '@/api/models/x-competitor'
import { X_SETTLING_DAYS } from './x-posts'
import { normalizeXTopic } from './x-topics'

export const X_VISIBLE_ROWS = 10

const NO_THEME = '__none__'

export enum XPostOrder {
  HIGHEST_MULTIPLE = 'highest_multiple',
  LOWEST_MULTIPLE = 'lowest_multiple',
  INTERACTIONS = 'interactions',
  BOOKMARKS = 'bookmarks',
  RECENT = 'recent',
}

export const X_POST_ORDER_LABELS: Record<XPostOrder, string> = {
  [XPostOrder.HIGHEST_MULTIPLE]: 'Maior múltiplo',
  [XPostOrder.LOWEST_MULTIPLE]: 'Menor múltiplo',
  [XPostOrder.INTERACTIONS]: 'Mais interações',
  [XPostOrder.BOOKMARKS]: 'Mais salvos',
  [XPostOrder.RECENT]: 'Mais recentes',
}

export const X_POST_ORIGIN_LABELS: Record<XPostSource, string> = {
  [XPostSource.RECENT]: 'Recentes',
  [XPostSource.SEARCH]: 'Melhores de 12 meses',
  [XPostSource.PINNED]: 'Fixado',
}

export type XPostSelection = {
  opening: string
  format: string
  theme: string
  origin: string
}

export const X_EMPTY_POST_SELECTION: XPostSelection = {
  opening: '',
  format: '',
  theme: '',
  origin: '',
}

export function listXThemeOptions(posts: XPost[]): [string, string][] {
  const names = new Map<string, string>()

  for (const theme of posts.flatMap((post) => post.theme ?? [])) {
    const key = normalizeXTopic(theme)
    names.set(key, names.get(key) ?? theme)
  }

  const options = [...names.values()]
    .sort((first, second) => first.localeCompare(second, 'pt-BR'))
    .map((name): [string, string] => [name, name])

  return posts.some((post) => post.theme === null)
    ? [...options, [NO_THEME, 'sem tema']]
    : options
}

function matchesOrigin(post: XPost, origin: string): boolean {
  if (origin === XPostSource.PINNED) {
    return post.isPinned || post.source === XPostSource.PINNED
  }

  return !origin || post.source === origin
}

export function filterXPosts(posts: XPost[], selection: XPostSelection): XPost[] {
  const { opening, format, theme, origin } = selection

  return posts.filter(
    (post) =>
      (!opening || post.opening === opening) &&
      (!format || post.format === format) &&
      (!theme || normalizeXTopic(post.theme ?? NO_THEME) === normalizeXTopic(theme)) &&
      matchesOrigin(post, origin),
  )
}

export function orderXPosts(
  posts: XPost[],
  order: XPostOrder,
  indicators: XPostIndicator[],
): XPost[] {
  const byUrl = new Map(indicators.map((item) => [item.url, item]))
  const multipleOf = (post: XPost) => byUrl.get(post.url)?.multiple ?? null
  const amounts: Record<XPostOrder, (post: XPost) => number | null> = {
    [XPostOrder.HIGHEST_MULTIPLE]: multipleOf,
    [XPostOrder.LOWEST_MULTIPLE]: multipleOf,
    [XPostOrder.INTERACTIONS]: (post) => byUrl.get(post.url)?.interactions ?? null,
    [XPostOrder.BOOKMARKS]: (post) => post.metrics.bookmarks,
    [XPostOrder.RECENT]: (post) => Date.parse(post.publishedAt),
  }
  const direction = order === XPostOrder.LOWEST_MULTIPLE ? 1 : -1

  return [...posts].sort((first, second) => {
    const firstAmount = amounts[order](first)
    const secondAmount = amounts[order](second)

    if (firstAmount === null || secondAmount === null) {
      return Number(firstAmount === null) - Number(secondAmount === null)
    }

    return (firstAmount - secondAmount) * direction
  })
}

export function listXPostTags(post: XPost, ageDays: number | undefined): string[] {
  return [
    post.isThread && 'thread',
    post.isPinned && 'fixado',
    post.isRepost && 'repost',
    post.source === XPostSource.SEARCH && 'melhores de 12 meses',
    ageDays !== undefined && ageDays < X_SETTLING_DAYS && 'menos de 7 dias: fora da mediana',
  ].filter((tag): tag is string => Boolean(tag))
}
