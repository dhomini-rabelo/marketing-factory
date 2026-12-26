import { formatCalendarDate } from '@/pages/search-performance/utils/format-snapshot-values'

type HotNewsReminderProps = {
  researchedAt: string
}

export function HotNewsReminder({ researchedAt }: HotNewsReminderProps) {
  return (
    <p
      role="status"
      aria-label="Lembrete de nova pesquisa de notícias"
      className="rounded-2 border-l-4 border-attention bg-bg px-3 py-1.5 text-[12.5px]"
    >
      Notícias de <b>{formatCalendarDate(researchedAt)}</b>: pesquise de novo
    </p>
  )
}
