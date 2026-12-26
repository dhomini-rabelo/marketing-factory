import type { XRoundSummary } from '@/api/models/x'
import { XCompetitorTab } from '@/pages/x/components/competitor/x-competitor-tab'
import { XCreatorsTab } from '@/pages/x/components/creators/x-creators-tab'
import { XOverviewTab } from '@/pages/x/components/overview/x-overview-tab'
import { XChapterContext } from '@/pages/x/contexts/x-chapter-context'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import {
  getXBanner,
  X_WAITS_FOR_PILOT,
  XBannerKind,
} from '@/pages/x/utils/x-round-state'

type XTabPanelProps = {
  rounds: XRoundSummary[]
}

export function XTabPanel({ rounds }: XTabPanelProps) {
  const { round } = useXRound()
  const { chapterId, companyName } = useXNavigation()
  const bannerKind = getXBanner(round, rounds)?.kind
  const isPilot = bannerKind === XBannerKind.PILOT_ONLY || bannerKind === XBannerKind.PILOT_RUNNING
  const isUncollected =
    (chapterId === 'companies' &&
      !round.competitors.some((competitor) => competitor.name === companyName)) ||
    (chapterId === 'creators' && !round.creators)

  if (isPilot && isUncollected) {
    return <p className="mt-6 text-ink-2">{X_WAITS_FOR_PILOT}</p>
  }

  return (
    <XChapterContext.Provider value={chapterId}>
      <div className="mt-4">
        {chapterId === 'overview' && <XOverviewTab />}
        {chapterId === 'companies' && companyName !== null && (
          <XCompetitorTab key={companyName} name={companyName} />
        )}
        {chapterId === 'creators' && <XCreatorsTab />}
      </div>
    </XChapterContext.Provider>
  )
}
