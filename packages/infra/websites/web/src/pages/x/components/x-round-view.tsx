import { useEffect } from 'react'
import type { XRoundSummary } from '@/api/models/x'
import { XBanners } from '@/pages/x/components/banners/x-banners'
import { XHeader } from '@/pages/x/components/header/x-header'
import { XTabPanel } from '@/pages/x/components/x-tab-panel'
import { XTabs } from '@/pages/x/components/x-tabs'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { X_OVERVIEW_TAB, XTabKind } from '@/pages/x/utils/x-tab'

type XRoundViewProps = {
  rounds: XRoundSummary[]
}

export function XRoundView({ rounds }: XRoundViewProps) {
  const { round } = useXRound()
  const { tab, openTab } = useXNavigation()
  const isTabMissing =
    tab.kind === XTabKind.COMPETITOR &&
    !round.expectedCompetitors.some((competitor) => competitor.name === tab.name)

  useEffect(() => {
    if (isTabMissing) {
      openTab(X_OVERVIEW_TAB)
    }
  }, [isTabMissing, openTab])

  return (
    <>
      <XHeader rounds={rounds} />
      <XBanners rounds={rounds} />
      <XTabs />
      {!isTabMissing && <XTabPanel rounds={rounds} />}
    </>
  )
}
