import { useEffect } from 'react'
import type { XRoundSummary } from '@/api/models/x'
import { XBanners } from '@/pages/x/components/banners/x-banners'
import { XHeader } from '@/pages/x/components/header/x-header'
import { XTabPanel } from '@/pages/x/components/x-tab-panel'
import { XTabs } from '@/pages/x/components/x-tabs'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXRound } from '@/pages/x/contexts/x-round-context'

type XRoundViewProps = {
  rounds: XRoundSummary[]
}

export function XRoundView({ rounds }: XRoundViewProps) {
  const { round } = useXRound()
  const { chapterId, companyName, openChapter } = useXNavigation()
  const isTabMissing =
    chapterId === 'companies' &&
    !round.expectedCompetitors.some((competitor) => competitor.name === companyName)

  useEffect(() => {
    if (isTabMissing) {
      openChapter('overview')
    }
  }, [isTabMissing, openChapter])

  return (
    <>
      <XHeader rounds={rounds} />
      <XBanners rounds={rounds} />
      <XTabs />
      {!isTabMissing && <XTabPanel rounds={rounds} />}
    </>
  )
}
