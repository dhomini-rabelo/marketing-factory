import type { Channel } from '@/api/models/channel-analysis'

export const RESEARCH_PAGE_TABS = [
  { slug: 'pesquisa-avancada', label: 'Pesquisa avançada' },
  { slug: 'pesquisa-inicial', label: 'Pesquisa inicial' },
] as const

export type ResearchPageTabSlug = (typeof RESEARCH_PAGE_TABS)[number]['slug']

export const DEFAULT_RESEARCH_PAGE_TAB: ResearchPageTabSlug = 'pesquisa-avancada'

type ResearchPageTabPathInput = { projectId: string; channel: Channel; slug: ResearchPageTabSlug }

export function findResearchPageTab(slug: string | undefined) {
  return RESEARCH_PAGE_TABS.find((tab) => tab.slug === slug)
}

export function buildResearchPageTabPath({ projectId, channel, slug }: ResearchPageTabPathInput) {
  return `/projects/${projectId}/channels/${channel}/${slug}`
}
