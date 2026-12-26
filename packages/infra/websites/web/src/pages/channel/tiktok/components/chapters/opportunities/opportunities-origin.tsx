import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'

export function OpportunitiesOrigin({ conclusionId }: { conclusionId: string }) {
  const { round } = useTiktokRound()
  const conclusion = round.data.summary.conclusions.find(({ id }) => id === conclusionId)

  return (
    <p className="text-[12px] leading-snug text-ink-2">
      <b>Saiu de:</b> {conclusion?.text ?? NOT_INFORMED}
    </p>
  )
}
