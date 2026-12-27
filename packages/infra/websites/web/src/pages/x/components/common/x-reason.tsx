import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import {
  explainXMissing,
  isXOldSample,
  type XMissingReasonInput,
} from '@/pages/x/utils/x-missing-reason'

type XReasonProps = XMissingReasonInput & {
  isCard?: boolean
}

export function XReason({ isCard = false, ...props }: XReasonProps) {
  const { round } = useXRound()
  const isOldSample = isXOldSample(round)

  return (
    <p className={isCard ? X_EMPTY_CARD_CLASS_NAME : 'text-ink-2'}>
      {explainXMissing({ isOldSample, ...props })}
    </p>
  )
}
