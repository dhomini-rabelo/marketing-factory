import { RESEARCH_PAGE_TABS } from '@/layout/utils/research/research-page-tabs'

export const SEO_PAGE_TABS = [
  { slug: 'calendario', label: 'Calendário' },
  { slug: 'desempenho', label: 'Desempenho dos posts' },
  { slug: 'planejamento', label: 'Planejamento' },
  { slug: 'site-no-google', label: 'Site no Google' },
  { slug: 'palavras-chave', label: 'Palavras-chave' },
  ...RESEARCH_PAGE_TABS,
] as const

export type SeoPageTabSlug = (typeof SEO_PAGE_TABS)[number]['slug']

export const DEFAULT_SEO_PAGE_TAB: SeoPageTabSlug = 'calendario'

export function findSeoPageTab(slug: string | undefined) {
  return SEO_PAGE_TABS.find((tab) => tab.slug === slug)
}

export function buildSeoPageTabPath(projectId: string, slug: SeoPageTabSlug) {
  const seoPath = `/projects/${projectId}/channels/seo`
  return slug === DEFAULT_SEO_PAGE_TAB ? seoPath : `${seoPath}/${slug}`
}
