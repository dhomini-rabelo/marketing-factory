import {
  InstagramLanguage,
  type InstagramLibrary,
  type InstagramLibraryPost,
  type InstagramTopic,
  type InstagramTopicSummary,
  InstagramTypicalViewsReason,
} from '@/api/models/instagram'
import { formatAmount } from './format'
import { sortPosts } from './post-filters'
import { hasDivergentViews, LANGUAGE_LABELS, NOT_MEASURED } from './post-labels'
import { TYPICAL_VIEWS_REASON_LABELS } from './reason-labels'

export type MissingLanguage = {
  label: string
  checked: number
}

const TOP_POSTS_COUNT = 10
const OPEN_TOPICS_COUNT = 3
const COMPARED_LANGUAGES = [InstagramLanguage.PORTUGUESE, InstagramLanguage.ENGLISH] as const

type ThemePostsInput = {
  posts: InstagramLibraryPost[]
  topic: InstagramTopic
}

export function listThemePosts({ posts, topic }: ThemePostsInput): InstagramLibraryPost[] {
  return sortPosts(
    posts.filter((post) => post.topics.includes(topic)),
    'views',
  )
}

export function listOpenTopics({ topicOrder, posts }: InstagramLibrary): InstagramTopic[] {
  return topicOrder
    .filter((topic) => posts.some((post) => post.topics.includes(topic)))
    .slice(0, OPEN_TOPICS_COUNT)
}

export function listTopPosts(posts: InstagramLibraryPost[]) {
  const measured = posts.filter((post) => post.publicPageViews.value !== null)

  return {
    top: sortPosts(measured, 'views').slice(0, TOP_POSTS_COUNT),
    measured: measured.length,
  }
}

type ThemeSummaryInput = {
  summary: InstagramTopicSummary
  posts: InstagramLibraryPost[]
}

export function describeTypicalResult({ summary, posts }: ThemeSummaryInput): string {
  const { typicalViews, typicalViewsReason } = summary
  const measured = posts.filter(
    (post) => post.publicPageViews.value !== null && !hasDivergentViews(post),
  ).length

  if (typicalViews !== null) {
    const views = formatAmount({
      value: typicalViews,
      singular: 'visualização',
      plural: 'visualizações',
    })
    return `resultado típico: ${views} (${measured} de ${summary.posts} medidos)`
  }
  if (typicalViewsReason === InstagramTypicalViewsReason.FEWER_THAN_FIVE_MEASURED_POSTS) {
    return `sem resultado típico: só ${measured} de ${summary.posts} com visualizações medidas`
  }
  const reason = typicalViewsReason ? TYPICAL_VIEWS_REASON_LABELS[typicalViewsReason] : NOT_MEASURED

  return `sem resultado típico: ${reason}`
}

export function describeThemeSummary({ summary, posts }: ThemeSummaryInput): string {
  const withoutAccount = posts.filter((post) => !post.account).length
  const otherLanguage = posts.filter((post) => post.language === InstagramLanguage.OTHER).length
  const unknownLanguage = posts.filter((post) => post.language === null).length
  const accounts = formatAmount({ value: summary.accounts, singular: 'conta', plural: 'contas' })

  return [
    formatAmount({ value: summary.posts, singular: 'post', plural: 'posts' }),
    withoutAccount > 0 ? `${accounts} (${withoutAccount} sem conta medida)` : accounts,
    ...COMPARED_LANGUAGES.map(
      (language) => `${summary.byLanguage[language]} em ${LANGUAGE_LABELS[language]}`,
    ),
    ...(otherLanguage > 0 ? [`${otherLanguage} em outro idioma`] : []),
    ...(unknownLanguage > 0 ? [`${unknownLanguage} de idioma não medido`] : []),
    describeTypicalResult({ summary, posts }),
  ].join(' · ')
}

export function describeCheckedLinks({ checkedByLanguage }: InstagramTopicSummary): string {
  const counts = COMPARED_LANGUAGES.map(
    (language) => `${checkedByLanguage[language]} em ${LANGUAGE_LABELS[language]}`,
  )

  return `Links conferidos neste tema: ${counts.join(' · ')}`
}

export function listMissingLanguages(summary: InstagramTopicSummary): MissingLanguage[] {
  return COMPARED_LANGUAGES.filter((language) => summary.byLanguage[language] === 0).map(
    (language) => ({
      label: LANGUAGE_LABELS[language],
      checked: summary.checkedByLanguage[language],
    }),
  )
}

export function wasThemeSearched({ checkedByLanguage, discarded }: InstagramTopicSummary): boolean {
  return discarded > 0 || COMPARED_LANGUAGES.some((language) => checkedByLanguage[language] > 0)
}
