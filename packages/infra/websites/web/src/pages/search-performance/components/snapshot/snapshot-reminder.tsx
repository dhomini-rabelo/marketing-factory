import type { SearchSnapshotSummary } from '@/api/models/search-snapshot'
import { formatCalendarDate } from '@/pages/search-performance/utils/format-snapshot-values'
import { countDaysSince, shouldShowReminder } from '@/pages/search-performance/utils/snapshot-reminder'

type SnapshotReminderProps = {
  latest: SearchSnapshotSummary
}

export function SnapshotReminder({ latest }: SnapshotReminderProps) {
  const days = countDaysSince(latest.collectedAt, new Date())

  if (!shouldShowReminder(days)) return null

  return (
    <aside
      aria-label="Lembrete de novo retrato"
      className="rounded-2 border-l-4 border-attention bg-card px-3.5 py-2.5 text-[13px] shadow-1"
    >
      O último retrato é de <b>{formatCalendarDate(latest.collectedAt)}</b>, há <b>{days} dias</b>. Grave um novo com o
      prompt.
    </aside>
  )
}
