export const INSTAGRAM_PAGE_TABS = [
  { slug: '', label: 'Pesquisa' },
  { slug: 'analise-inicial', label: 'Análise inicial' },
] as const

export type InstagramPageTabSlug = (typeof INSTAGRAM_PAGE_TABS)[number]['slug']

export function findInstagramPageTab(slug: string | undefined) {
  return INSTAGRAM_PAGE_TABS.find((tab) => tab.slug === (slug ?? ''))
}

export function buildInstagramPageTabPath(projectId: string, slug: InstagramPageTabSlug) {
  const instagramPath = `/projects/${projectId}/channels/instagram`
  return slug === '' ? instagramPath : `${instagramPath}/${slug}`
}
