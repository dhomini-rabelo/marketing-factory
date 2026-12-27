import { InstagramTopic, type InstagramLibraryPost } from '@/api/models/instagram'
import { ACCOUNT_TYPE_LABELS, FORMAT_LABELS, LANGUAGE_LABELS, NOT_MEASURED } from './post-labels'
import { TOPIC_LABELS } from './topic-labels'

export type FilterKey = 'topic' | 'language' | 'accountType' | 'format' | 'openingType' | 'period'

export type SortKey = 'views' | 'viewsPerFollower' | 'timesNormal' | 'date'

export type PostFilters = Record<FilterKey, string>

export type PostSelection = {
  filters: PostFilters
  sort: SortKey
  postCodes: string[] | null
}

export type FilterOption = {
  value: string
  label: string
}

export type FilterField = {
  key: FilterKey
  label: string
  allLabel: string
  options: FilterOption[]
}

type ValueFilterKey = Exclude<FilterKey, 'topic' | 'period'>

export const ALL = ''

export const UNMEASURED = 'unmeasured'

export const EMPTY_FILTERS: PostFilters = {
  topic: ALL,
  language: ALL,
  accountType: ALL,
  format: ALL,
  openingType: ALL,
  period: ALL,
}

export const DEFAULT_SORT: SortKey = 'views'

export const INITIAL_SELECTION: PostSelection = {
  filters: EMPTY_FILTERS,
  sort: DEFAULT_SORT,
  postCodes: null,
}

export const SORT_LABELS: Record<SortKey, string> = {
  views: 'visualizações',
  viewsPerFollower: 'visualizações por seguidor',
  timesNormal: 'vezes o normal da conta (aba com login)',
  date: 'mais recente',
}

const DAY_IN_MILLISECONDS = 86400000

const PERIOD_OPTIONS: FilterOption[] = [
  { value: '30', label: 'últimos 30 dias' },
  { value: '90', label: 'últimos 90 dias' },
  { value: '365', label: 'últimos 12 meses' },
]

const SORT_VALUES: Record<SortKey, (post: InstagramLibraryPost) => number | null> = {
  views: (post) => post.publicPageViews.value,
  viewsPerFollower: (post) => post.viewsPerFollower,
  timesNormal: (post) => post.timesNormal,
  date: (post) => Date.parse(post.publishedAt),
}

const FILTER_VALUES: Record<ValueFilterKey, (post: InstagramLibraryPost) => string | null> = {
  language: (post) => post.language,
  accountType: (post) => post.accountType,
  format: (post) => post.format,
  openingType: (post) => post.claudeReading.openingType || null,
}

const VALUE_FIELDS: { key: ValueFilterKey; label: string; labels: Partial<Record<string, string>> }[] =
  [
    { key: 'language', label: 'Idioma', labels: LANGUAGE_LABELS },
    { key: 'accountType', label: 'Tipo de conta', labels: ACCOUNT_TYPE_LABELS },
    { key: 'format', label: 'Formato', labels: FORMAT_LABELS },
    { key: 'openingType', label: 'Tipo de abertura', labels: {} },
  ]

function compareBy(sort: SortKey) {
  const read = SORT_VALUES[sort]
  return (first: InstagramLibraryPost, second: InstagramLibraryPost) =>
    (read(second) ?? Number.MIN_SAFE_INTEGER) - (read(first) ?? Number.MIN_SAFE_INTEGER)
}

export function sortPosts(posts: InstagramLibraryPost[], sort: SortKey): InstagramLibraryPost[] {
  const byChosen = compareBy(sort)
  const byViews = compareBy(DEFAULT_SORT)
  return [...posts].sort((first, second) => byChosen(first, second) || byViews(first, second))
}

export function hasSortValue(post: InstagramLibraryPost, sort: SortKey): boolean {
  return SORT_VALUES[sort](post) !== null
}

export function isSelectionChanged({ filters, sort, postCodes }: PostSelection): boolean {
  const hasFilter = Object.values(filters).some((value) => value !== ALL)

  return sort !== DEFAULT_SORT || postCodes !== null || hasFilter
}

export function findLatestReadAt(posts: InstagramLibraryPost[]): string | null {
  return posts.map((post) => post.readAt).sort().at(-1) ?? null
}

type PeriodInput = {
  post: InstagramLibraryPost
  days: string
  referenceDate: string | null
}

function isWithinPeriod({ post, days, referenceDate }: PeriodInput): boolean {
  if (days === ALL) return true
  if (!referenceDate) return false
  const age = Date.parse(referenceDate) - Date.parse(post.publishedAt)
  return age / DAY_IN_MILLISECONDS <= Number(days)
}

type FilterPostsInput = {
  posts: InstagramLibraryPost[]
  filters: PostFilters
  postCodes?: PostSelection['postCodes']
}

export function filterPosts({ posts, filters, postCodes = null }: FilterPostsInput): InstagramLibraryPost[] {
  const referenceDate = findLatestReadAt(posts)

  return posts.filter(
    (post) =>
      (postCodes === null || postCodes.includes(post.code)) &&
      (filters.topic === ALL || post.topics.includes(filters.topic as InstagramTopic)) &&
      isWithinPeriod({ post, days: filters.period, referenceDate }) &&
      VALUE_FIELDS.every(
        ({ key }) =>
          filters[key] === ALL || (FILTER_VALUES[key](post) ?? UNMEASURED) === filters[key],
      ),
  )
}

function listValueOptions(
  posts: InstagramLibraryPost[],
  { key, labels }: (typeof VALUE_FIELDS)[number],
): FilterOption[] {
  const values = new Set(posts.map((post) => FILTER_VALUES[key](post) ?? UNMEASURED))

  return [...values]
    .sort(
      (first, second) =>
        Number(first === UNMEASURED) - Number(second === UNMEASURED) || first.localeCompare(second),
    )
    .map((value) => ({
      value,
      label: value === UNMEASURED ? NOT_MEASURED : (labels[value] ?? value),
    }))
}

export function listFilterFields(posts: InstagramLibraryPost[]): FilterField[] {
  const topicField: FilterField = {
    key: 'topic',
    label: 'Tema',
    allLabel: 'todos',
    options: Object.values(InstagramTopic).map((topic) => ({
      value: topic,
      label: `${TOPIC_LABELS[topic]} (${posts.filter((post) => post.topics.includes(topic)).length})`,
    })),
  }
  const valueFields: FilterField[] = VALUE_FIELDS.map((field) => ({
    key: field.key,
    label: field.label,
    allLabel: 'todos',
    options: listValueOptions(posts, field),
  })).filter((field) => field.options.some((option) => option.value !== UNMEASURED))
  const periodField: FilterField = {
    key: 'period',
    label: 'Período',
    allLabel: 'qualquer data',
    options: PERIOD_OPTIONS,
  }

  return [topicField, ...valueFields, periodField]
}
