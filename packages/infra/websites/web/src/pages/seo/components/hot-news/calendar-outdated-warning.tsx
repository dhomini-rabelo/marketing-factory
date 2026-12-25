import { PostCalendarPromptCard } from '@/pages/seo/components/post-calendar/post-calendar-prompt-card'
import { formatCalendarDate } from '@/pages/search-performance/utils/format-snapshot-values'

type CalendarOutdatedWarningProps = {
  projectId: string
  researchedAt: string
  calendarGeneratedAt: string
}

export function CalendarOutdatedWarning({ projectId, researchedAt, calendarGeneratedAt }: CalendarOutdatedWarningProps) {
  return (
    <aside
      aria-label="Notícias mais novas que o calendário"
      className="grid gap-3 rounded-2 border-l-4 border-attention bg-card px-3.5 py-2.5 text-[13px] shadow-1"
    >
      <p>
        <b>Há notícias mais novas que o calendário: gere o calendário de novo.</b>{' '}
        <span className="text-ink-2">
          Calendário gerado em {formatCalendarDate(calendarGeneratedAt)}; notícias pesquisadas em{' '}
          {formatCalendarDate(researchedAt)}.
        </span>
      </p>
      <PostCalendarPromptCard projectId={projectId} title="Gerar o calendário de novo" variant="secondary" />
    </aside>
  )
}
