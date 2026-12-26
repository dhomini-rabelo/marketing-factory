import { XTabButton } from '@/pages/x/components/x-tab-button'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import {
  buildXCompanyDestination,
  X_CREATORS_DESTINATION,
  X_OVERVIEW_DESTINATION,
} from '@/pages/x/utils/x-destination'

export function XTabs() {
  const { round } = useXRound()
  const { expectedCompetitors, missing } = round

  return (
    <nav
      aria-label="Visão geral, concorrentes ou criadores"
      data-secao="abas"
      className="mt-3 flex flex-wrap gap-1.5"
    >
      <XTabButton destination={X_OVERVIEW_DESTINATION} label="Visão geral" />
      {expectedCompetitors.map(({ name }) => (
        <XTabButton
          key={name}
          destination={buildXCompanyDestination(name)}
          label={name}
          missingReason={missing.competitors.find((item) => item.name === name)?.reason}
        />
      ))}
      <XTabButton destination={X_CREATORS_DESTINATION} label="Criadores" missingReason={missing.creators} />
    </nav>
  )
}
