import type { XRoundSummary } from '@/api/models/x'
import { XCollectActions } from '@/pages/x/components/header/x-collect-actions'
import { XRoundPeriods } from '@/pages/x/components/header/x-round-periods'
import { XRoundPicker } from '@/pages/x/components/header/x-round-picker'
import { XRoundSeals } from '@/pages/x/components/header/x-round-seals'
import { useXRound } from '@/pages/x/contexts/x-round-context'

type XHeaderProps = {
  rounds: XRoundSummary[]
}

export function XHeader({ rounds }: XHeaderProps) {
  const { summary } = useXRound()

  return (
    <header data-secao="barra" className="mt-2.5">
      <div className="flex flex-wrap items-start gap-3.5">
        <XRoundPicker rounds={rounds} />
        <XRoundSeals />
        <p className="py-1.5 text-[13px] text-ink-2">
          {summary.savedCompetitorsCount} de {summary.expectedCompetitorsCount} concorrentes
        </p>
        <XCollectActions rounds={rounds} />
      </div>
      <XRoundPeriods rounds={rounds} />
    </header>
  )
}
