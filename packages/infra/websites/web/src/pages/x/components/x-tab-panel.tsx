import type { XRoundSummary } from '@/api/models/x'
import { XCompetitorTab } from '@/pages/x/components/competitor/x-competitor-tab'
import { XCreatorsTab } from '@/pages/x/components/creators/x-creators-tab'
import { XOverviewTab } from '@/pages/x/components/overview/x-overview-tab'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import {
  getXBanner,
  X_WAITS_FOR_PILOT,
  XBannerKind,
} from '@/pages/x/utils/x-round-state'
import { XTabKind } from '@/pages/x/utils/x-tab'

type XTabPanelProps = {
  rounds: XRoundSummary[]
}

export function XTabPanel({ rounds }: XTabPanelProps) {
  const { round } = useXRound()
  const { tab } = useXNavigation()
  const bannerKind = getXBanner(round, rounds)?.kind
  const isPilot = bannerKind === XBannerKind.PILOT_ONLY || bannerKind === XBannerKind.PILOT_RUNNING
  const isUncollected =
    (tab.kind === XTabKind.COMPETITOR &&
      !round.competitors.some((competitor) => competitor.name === tab.name)) ||
    (tab.kind === XTabKind.CREATORS && !round.creators)

  if (isPilot && isUncollected) {
    return <p className="mt-6 text-ink-2">{X_WAITS_FOR_PILOT}</p>
  }

  return (
    <div className="mt-4">
      {tab.kind === XTabKind.OVERVIEW && <XOverviewTab />}
      {tab.kind === XTabKind.COMPETITOR && <XCompetitorTab key={tab.name} name={tab.name} />}
      {tab.kind === XTabKind.CREATORS && <XCreatorsTab />}
    </div>
  )
}
