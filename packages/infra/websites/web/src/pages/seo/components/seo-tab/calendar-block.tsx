import { PostCalendarMonthBlock } from '@/pages/seo/components/post-calendar/post-calendar-month-block'
import { SeoBlock } from '@/pages/seo/components/seo-tab/seo-block'

type CalendarBlockProps = {
  projectId: string
}

export function CalendarBlock({ projectId }: CalendarBlockProps) {
  return (
    <SeoBlock
      id="calendario-de-posts"
      title="Calendário (blog)"
      description="Só os posts do blog, com o selo de gerado ou não gerado."
    >
      <PostCalendarMonthBlock projectId={projectId} />
    </SeoBlock>
  )
}
