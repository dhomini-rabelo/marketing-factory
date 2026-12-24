import { XTabButton } from '@/pages/x/components/x-tab-button'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { buildXCompetitorTab, X_CREATORS_TAB, X_OVERVIEW_TAB } from '@/pages/x/utils/x-tab'

export function XTabs() {
  const { round } = useXRound()
  const { expectedCompetitors, missing } = round

  return (
    <nav
      aria-label="Visão geral, concorrentes ou criadores"
      data-secao="abas"
      className="mt-3 flex flex-wrap gap-1.5"
    >
      <XTabButton tab={X_OVERVIEW_TAB} label="Visão geral" />
      {expectedCompetitors.map(({ name }) => (
        <XTabButton
          key={name}
          tab={buildXCompetitorTab(name)}
          label={name}
          missingReason={missing.competitors.find((item) => item.name === name)?.reason}
        />
      ))}
      <XTabButton tab={X_CREATORS_TAB} label="Criadores" missingReason={missing.creators} />
    </nav>
  )
}
