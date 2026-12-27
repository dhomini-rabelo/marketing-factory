export const YOUTUBE_PAGE_TABS = [
  { slug: '', label: 'Pesquisa inicial' },
  { slug: 'pesquisa-avancada', label: 'Pesquisa avançada' },
] as const

export type YoutubePageTabSlug = (typeof YOUTUBE_PAGE_TABS)[number]['slug']

export function findYoutubePageTab(slug: string | undefined) {
  return YOUTUBE_PAGE_TABS.find((tab) => tab.slug === (slug ?? ''))
}

export function buildYoutubePageTabPath(projectId: string, slug: YoutubePageTabSlug) {
  const youtubePath = `/projects/${projectId}/channels/youtube`
  return slug === '' ? youtubePath : `${youtubePath}/${slug}`
}
