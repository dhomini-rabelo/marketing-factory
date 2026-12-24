import { XTool } from '@/api/models/x'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { explainXMissing, type XMissingReasonInput } from '@/pages/x/utils/x-missing-reason'

export function XReason(props: XMissingReasonInput) {
  const { round } = useXRound()
  const isOldSample = round.tool === XTool.CLAUDE_CODE

  return <p className="text-ink-2">{explainXMissing({ isOldSample, ...props })}</p>
}
