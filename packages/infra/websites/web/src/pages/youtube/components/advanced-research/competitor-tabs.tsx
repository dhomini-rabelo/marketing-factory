import type { YoutubeCompetitor } from '@/api/models/youtube-research'
import { SeoTabButton } from '@/pages/seo/components/seo-tab-button'
import { SEO_OVERVIEW_TAB } from '@/pages/seo/utils/seo-tab'

type CompetitorTabsProps = {
  competitors: YoutubeCompetitor[]
}

export function CompetitorTabs({ competitors }: CompetitorTabsProps) {
  return (
    <nav aria-label="Visão geral ou um concorrente" data-secao="abas-concorrentes" className="mt-2 flex flex-wrap gap-1.5">
      <SeoTabButton tab={SEO_OVERVIEW_TAB}>Visão geral</SeoTabButton>
      {competitors.map((competitor) => (
        <SeoTabButton key={competitor.name} tab={competitor.name}>
          {competitor.name}
        </SeoTabButton>
      ))}
    </nav>
  )
}
