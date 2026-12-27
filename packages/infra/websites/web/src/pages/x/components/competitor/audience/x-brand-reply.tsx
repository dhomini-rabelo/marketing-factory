import { useXRound } from '@/pages/x/contexts/x-round-context'
import { useXFocusTarget } from '@/pages/x/hooks/use-x-focus-target'
import { X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'
import { buildXIndicatorFocusKey } from '@/pages/x/utils/x-focus-key'

type XBrandReplyProps = {
  indicatorKey: string
  replied: number
}

export function XBrandReply({ indicatorKey, replied }: XBrandReplyProps) {
  const { indicators } = useXRound()
  const { ref } = useXFocusTarget<HTMLParagraphElement>(buildXIndicatorFocusKey(indicatorKey))
  const sample = indicators?.indicators.find((item) => item.key === indicatorKey)?.sample

  return (
    <p ref={ref} data-indicator={indicatorKey}>
      {!indicators && `Resposta da marca: ${X_LOAD_FAILED}`}
      {indicators && !sample && 'não deu para saber se a marca respondeu'}
      {indicators && Boolean(sample) && `marca respondeu ${replied} de ${sample}`}
    </p>
  )
}
