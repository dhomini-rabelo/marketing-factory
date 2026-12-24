import { PostCalendarMonthBlock } from '@/pages/seo/components/post-calendar/post-calendar-month-block'
import { SeoBlock } from '@/pages/seo/components/seo-tab/seo-block'

type CalendarBlockProps = {
  projectId: string
}

export function CalendarBlock({ projectId }: CalendarBlockProps) {
  return (
    <SeoBlock
      id="calendario-de-posts"
      title="Calendário (blog e site)"
      description="Só o que é publicado no blog e no site, porque é o que conta para o Google."
    >
      <PostCalendarMonthBlock projectId={projectId} />
    </SeoBlock>
  )
}
