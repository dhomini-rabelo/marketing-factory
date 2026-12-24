import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'
import { listXYearRepeats } from '@/pages/x/utils/x-year'

type XYearRepeatsProps = {
  competitorName: string
}

export function XYearRepeats({ competitorName }: XYearRepeatsProps) {
  const { indicators } = useXRound()
  const { focusKey } = useXNavigation()

  if (!indicators) {
    return <p className="text-ink-2">{X_LOAD_FAILED}</p>
  }

  const repeats = listXYearRepeats(competitorName, indicators, focusKey)

  if (repeats.length === 0) {
    return <p className="text-ink-2">Nada se repete entre os mais fortes de dois trimestres</p>
  }

  return (
    <ul aria-label="O que se repete" className="grid gap-1">
      {repeats.map((repeat) => (
        <li key={repeat.key}>
          {repeat.label} aparece entre os 3 mais fortes em{' '}
          <XIndicatorValue indicatorKey={repeat.key} /> de {repeat.sample} trimestres
        </li>
      ))}
    </ul>
  )
}
