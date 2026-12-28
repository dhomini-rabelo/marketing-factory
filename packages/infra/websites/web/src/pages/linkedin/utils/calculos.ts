import type { LinkedinCompetitorHttp, LinkedinPost, PostFormat } from '@/api/models/linkedin-competitor'

const WINDOW_DAYS = 90
const DAYS_PER_WEEK = 7
const MAX_POSTS = 50
const PERCENT = 100
const NOON = 'T12:00:00'
const TITLE_MAX_LENGTH = 90

export const NOT_SHOWN = 'não aparece'

export const FORMAT_LABELS: Record<PostFormat, string> = {
  text: 'Texto',
  image: 'Imagem',
  carousel: 'Carrossel',
  video: 'Vídeo',
  poll: 'Enquete',
  article: 'Artigo',
  document: 'Documento',
  other: 'Outro',
}

export const FORMAT_COLORS: Record<PostFormat, string> = {
  carousel: '#5b6cf2',
  text: '#8f9bf7',
  video: '#2f8f6b',
  image: '#e0a02a',
  poll: '#d46a4a',
  article: '#6b7280',
  document: '#9ca3af',
  other: '#b9bac4',
}

const WEEKDAY_LABELS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom']
const SUNDAY_INDEX = 6
const SUNDAY_JS_DAY = 0

export type FormatStat = {
  format: PostFormat
  count: number
  averageReactions: number | null
}

export type WeekdayStat = {
  label: string
  count: number
}

export type CompetitorStats = {
  authorialPosts: LinkedinPost[]
  postsPerWeek: number
  isPostsPerWeekMinimum: boolean
  dominantFormat: PostFormat | null
  averageReactions: number | null
  averageShareOfFollowers: number | null
  formats: FormatStat[]
  weekdays: WeekdayStat[]
  topPosts: LinkedinPost[]
}

export function isAuthorial(post: LinkedinPost): boolean {
  return !post.isRepost && !post.isPinned
}

function average(values: Array<number | null>): number | null {
  const shown = values.filter((value) => value !== null)
  if (shown.length === 0) return null
  return shown.reduce((sum, value) => sum + value, 0) / shown.length
}

export function formatMetric(value: number | null): string {
  return value === null ? NOT_SHOWN : value.toLocaleString('pt-BR')
}

export function formatDecimal(value: number, digits = 1): string {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

export function formatPostDate(date: string): string {
  return new Date(`${date}${NOON}`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function sortByReactions(posts: LinkedinPost[]): LinkedinPost[] {
  return [...posts].sort((first, second) => (second.reactions ?? -1) - (first.reactions ?? -1))
}

export function sortByDate(posts: LinkedinPost[]): LinkedinPost[] {
  return [...posts].sort((first, second) => second.publishedAt.localeCompare(first.publishedAt))
}

export function splitTitle(text: string): { title: string; rest: string } {
  const sentenceEnd = text.search(/[.?!]\s/)
  const hasShortSentence = sentenceEnd !== -1 && sentenceEnd < TITLE_MAX_LENGTH
  if (hasShortSentence) return { title: text.slice(0, sentenceEnd + 1), rest: text.slice(sentenceEnd + 2) }
  if (text.length <= TITLE_MAX_LENGTH) return { title: text, rest: '' }
  return { title: `${text.slice(0, TITLE_MAX_LENGTH).trimEnd()}…`, rest: text }
}

export function computeStats(data: LinkedinCompetitorHttp): CompetitorStats {
  const authorialPosts = data.posts.filter(isAuthorial)
  const formatCounts = new Map<PostFormat, LinkedinPost[]>()
  authorialPosts.forEach((post) => formatCounts.set(post.format, [...(formatCounts.get(post.format) ?? []), post]))

  const formats = [...formatCounts.entries()]
    .map(([format, posts]) => ({ format, count: posts.length, averageReactions: average(posts.map((post) => post.reactions)) }))
    .sort((first, second) => second.count - first.count)

  const weekdayCounts = WEEKDAY_LABELS.map(() => 0)
  authorialPosts.forEach((post) => {
    const jsDay = new Date(`${post.publishedAt}${NOON}`).getDay()
    weekdayCounts[jsDay === SUNDAY_JS_DAY ? SUNDAY_INDEX : jsDay - 1] += 1
  })

  const averageReactions = average(authorialPosts.map((post) => post.reactions))
  const followers = data.followers
  const canShowShare = followers !== null && followers > 0 && averageReactions !== null

  return {
    authorialPosts,
    postsPerWeek: authorialPosts.length / (WINDOW_DAYS / DAYS_PER_WEEK),
    isPostsPerWeekMinimum: data.posts.length >= MAX_POSTS,
    dominantFormat: formats[0]?.format ?? null,
    averageReactions,
    averageShareOfFollowers: canShowShare ? (averageReactions / followers) * PERCENT : null,
    formats,
    weekdays: WEEKDAY_LABELS.map((label, index) => ({ label, count: weekdayCounts[index] })),
    topPosts: sortByReactions(authorialPosts).slice(0, 5),
  }
}
