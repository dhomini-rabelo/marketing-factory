import {
  COMPETITORS_STATUS_LABELS,
  CompetitorsStatus,
  getCompetitorsStatus,
} from '@/pages/project-home/utils/competitors-status'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { cn } from '@/layout/utils/styles'

type CompetitorsStatusSealProps = {
  projectId: string
}

const STATUS_CLASSES: Record<CompetitorsStatus, string> = {
  [CompetitorsStatus.NONE]: 'border-dashed border-[#c2c2bf] font-medium text-ink-3',
  [CompetitorsStatus.PENDING]: 'border-[#d9b36a] bg-[#fffaf1] font-semibold text-attention',
  [CompetitorsStatus.APPROVED]: 'border-support/30 bg-support-soft font-semibold text-support',
}

export function CompetitorsStatusSeal({ projectId }: CompetitorsStatusSealProps) {
  const competitorsRequest = useCompetitorsData(projectId)
  const { data } = competitorsRequest.state

  if (!data) return null

  const status = getCompetitorsStatus(data)

  return (
    <span className={cn('rounded-full border px-1.5 py-[3px] text-[10.5px] leading-none', STATUS_CLASSES[status])}>
      {COMPETITORS_STATUS_LABELS[status]}
    </span>
  )
}
