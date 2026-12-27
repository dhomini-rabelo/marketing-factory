import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { useXFocusKey } from '@/pages/x/hooks/use-x-focus-key'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'
import { listXYearRepeats } from '@/pages/x/utils/x-year'

type XYearRepeatsProps = {
  competitorName: string
}

export function XYearRepeats({ competitorName }: XYearRepeatsProps) {
  const { indicators } = useXRound()
  const focusKey = useXFocusKey()

  if (!indicators) {
    return <p className={X_EMPTY_CARD_CLASS_NAME}>{X_LOAD_FAILED}</p>
  }

  const repeats = listXYearRepeats(competitorName, indicators, focusKey)

  if (repeats.length === 0) {
    return (
      <p className={X_EMPTY_CARD_CLASS_NAME}>
        Nada se repete entre os mais fortes de dois trimestres
      </p>
    )
  }

  return (
    <div className="grid gap-1.5 rounded-3 bg-card px-3.5 py-3 shadow-1 [overflow-wrap:anywhere]">
      <p className="font-semibold">
        Repetido entre os 3 posts com mais interação de cada trimestre
      </p>
      <ul aria-label="O que se repete" className="flex flex-wrap gap-x-4 gap-y-1">
        {repeats.map((repeat) => (
          <li key={repeat.key}>
            {repeat.label}: <XIndicatorValue indicatorKey={repeat.key} /> de {repeat.sample}{' '}
            trimestres
          </li>
        ))}
      </ul>
    </div>
  )
}
