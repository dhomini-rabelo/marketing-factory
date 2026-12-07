import { useParams } from 'react-router'
import { CalendarOutdatedNotice } from '@/pages/seo/components/hot-news/calendar-outdated-notice'
import { HotNewsPart } from '@/pages/seo/components/hot-news/hot-news-part'
import { PostCalendarMonthBlock } from '@/pages/seo/components/post-calendar/post-calendar-month-block'
import { PostCalendarPlanBlock } from '@/pages/seo/components/post-calendar/post-calendar-plan-block'
import { KeywordsBlock } from '@/pages/seo/components/seo-tab/keywords-block'
import { PostPerformanceBlock } from '@/pages/seo/components/seo-tab/post-performance-block'
import { ResearchBlock } from '@/pages/seo/components/seo-tab/research-block'
import { SeoBlock } from '@/pages/seo/components/seo-tab/seo-block'
import { SeoSectionNav } from '@/pages/seo/components/seo-tab/seo-section-nav'
import { SiteOnGoogleBlock } from '@/pages/seo/components/seo-tab/site-on-google-block'
import { useScrollToHash } from '@/pages/seo/hooks/use-scroll-to-hash'
import { SEO_TAB_SECTIONS } from '@/pages/seo/utils/seo-tab-sections'

export function SeoPage() {
  const { projectId = '' } = useParams()
  useScrollToHash()

  return (
    <div className="grid content-start">
      <div className="grid gap-3 px-9 pt-5">
        <p className="text-[13px] text-ink-3">Redes sociais / SEO</p>
        <h1 className="font-brand text-[34px] font-extrabold leading-none tracking-[-0.03em]">SEO</h1>
      </div>
      <SeoSectionNav sections={SEO_TAB_SECTIONS} />
      <main className="grid content-start gap-9 px-9 pb-12 pt-5">
        <SiteOnGoogleBlock projectId={projectId} />
        <KeywordsBlock projectId={projectId} />
        <ResearchBlock projectId={projectId} />
        <SeoBlock
          id="planejamento-de-posts"
          step="4"
          title="Planejamento de posts"
          description="Pauta de blog e site do mês, montada a partir das três fontes abaixo, com notícias quentes verificadas como gancho."
        >
          <HotNewsPart projectId={projectId} />
          <CalendarOutdatedNotice projectId={projectId} />
          <PostCalendarPlanBlock projectId={projectId} />
        </SeoBlock>
        <SeoBlock
          id="calendario-de-posts"
          step="5"
          title="Calendário (blog e site)"
          description="Só o que é publicado no blog e no site, porque é o que conta para o Google."
        >
          <PostCalendarMonthBlock projectId={projectId} />
        </SeoBlock>
        <PostPerformanceBlock projectId={projectId} />
      </main>
    </div>
  )
}
