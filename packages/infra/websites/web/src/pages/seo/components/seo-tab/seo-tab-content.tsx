import { AdvancedResearchBlock } from '@/pages/seo/components/seo-tab/advanced-research-block'
import { CalendarBlock } from '@/pages/seo/components/seo-tab/calendar-block'
import { InitialResearchBlock } from '@/pages/seo/components/seo-tab/initial-research-block'
import { KeywordsBlock } from '@/pages/seo/components/seo-tab/keywords-block'
import { PlanningBlock } from '@/pages/seo/components/seo-tab/planning-block'
import { PostPerformanceBlock } from '@/pages/seo/components/seo-tab/post-performance-block'
import { SiteOnGoogleBlock } from '@/pages/seo/components/seo-tab/site-on-google-block'
import type { SeoPageTabSlug } from '@/pages/seo/utils/seo-page-tabs'

type SeoTabContentProps = {
  slug: SeoPageTabSlug
  projectId: string
}

export function SeoTabContent({ slug, projectId }: SeoTabContentProps) {
  switch (slug) {
    case 'calendario':
      return <CalendarBlock projectId={projectId} />
    case 'desempenho':
      return <PostPerformanceBlock projectId={projectId} />
    case 'planejamento':
      return <PlanningBlock projectId={projectId} />
    case 'site-no-google':
      return <SiteOnGoogleBlock projectId={projectId} />
    case 'palavras-chave':
      return <KeywordsBlock projectId={projectId} />
    case 'pesquisa-inicial':
      return <InitialResearchBlock projectId={projectId} />
    case 'pesquisa-avancada':
      return <AdvancedResearchBlock />
  }
}
