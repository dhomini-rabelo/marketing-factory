import { CalendarOutdatedNotice } from '@/pages/seo/components/hot-news/calendar-outdated-notice'
import { HotNewsPart } from '@/pages/seo/components/hot-news/hot-news-part'
import { PostCalendarPlanBlock } from '@/pages/seo/components/post-calendar/post-calendar-plan-block'
import { SeoBlock } from '@/pages/seo/components/seo-tab/seo-block'

type PlanningBlockProps = {
  projectId: string
}

export function PlanningBlock({ projectId }: PlanningBlockProps) {
  return (
    <SeoBlock
      id="planejamento-de-posts"
      title="Planejamento de posts"
      description="Pauta de posts de blog do mês, montada a partir das três fontes abaixo, com notícias quentes verificadas como gancho."
    >
      <HotNewsPart projectId={projectId} />
      <CalendarOutdatedNotice projectId={projectId} />
      <PostCalendarPlanBlock projectId={projectId} />
    </SeoBlock>
  )
}
