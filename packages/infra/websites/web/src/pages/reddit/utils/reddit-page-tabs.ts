export const REDDIT_PAGE_TABS = [
  { slug: '', label: 'Pesquisa inicial' },
  { slug: 'pesquisa-avancada', label: 'Pesquisa avançada' },
] as const

export type RedditPageTabSlug = (typeof REDDIT_PAGE_TABS)[number]['slug']

export function findRedditPageTab(slug: string | undefined) {
  return REDDIT_PAGE_TABS.find((tab) => tab.slug === (slug ?? ''))
}

export function buildRedditPageTabPath(projectId: string, slug: RedditPageTabSlug) {
  const redditPath = `/projects/${projectId}/channels/reddit`
  return slug === '' ? redditPath : `${redditPath}/${slug}`
}
