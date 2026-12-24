import { useXRound } from '@/pages/x/contexts/x-round-context'
import {
  explainXMissing,
  isXOldSample,
  type XMissingReasonInput,
} from '@/pages/x/utils/x-missing-reason'

export function XReason(props: XMissingReasonInput) {
  const { round } = useXRound()
  const isOldSample = isXOldSample(round)

  return <p className="text-ink-2">{explainXMissing({ isOldSample, ...props })}</p>
}
