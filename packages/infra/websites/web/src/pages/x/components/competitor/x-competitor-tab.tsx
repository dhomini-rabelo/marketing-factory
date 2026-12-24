import { XProfileStatus } from '@/api/models/x-competitor'
import { XAllPostsSection } from '@/pages/x/components/competitor/all-posts/x-all-posts-section'
import { XAudienceSection } from '@/pages/x/components/competitor/audience/x-audience-section'
import { XLimitsSection } from '@/pages/x/components/competitor/limits/x-limits-section'
import { XMentionsSection } from '@/pages/x/components/competitor/mentions/x-mentions-section'
import { XPeopleSection } from '@/pages/x/components/competitor/people/x-people-section'
import { XPerformanceSection } from '@/pages/x/components/competitor/performance/x-performance-section'
import { XPostsSection } from '@/pages/x/components/competitor/posts/x-posts-section'
import { XPositioningSection } from '@/pages/x/components/competitor/positioning/x-positioning-section'
import { XKeyNumbers } from '@/pages/x/components/competitor/summary/x-key-numbers'
import { XNoAccount } from '@/pages/x/components/competitor/summary/x-no-account'
import { XSummarySection } from '@/pages/x/components/competitor/summary/x-summary-section'
import { useXRound } from '@/pages/x/contexts/x-round-context'

type XCompetitorTabProps = {
  name: string
}

export function XCompetitorTab({ name }: XCompetitorTabProps) {
  const { round } = useXRound()
  const competitor = round.competitors.find((item) => item.name === name)

  return (
    <section aria-label={name} className="grid gap-7">
      <h2 className="text-lg font-bold">{name}</h2>
      {!competitor && <p className="text-ink-2">Ainda não coletado</p>}
      {competitor && competitor.profile.status !== XProfileStatus.FOUND && (
        <>
          <XNoAccount competitor={competitor} />
          <XMentionsSection competitor={competitor} />
        </>
      )}
      {competitor && competitor.profile.status === XProfileStatus.FOUND && (
        <>
          <XSummarySection competitor={competitor}>
            <XKeyNumbers competitor={competitor} />
          </XSummarySection>
          <XPositioningSection competitor={competitor} />
          <XPerformanceSection competitor={competitor} />
          <XPostsSection competitor={competitor} />
          <XAudienceSection competitor={competitor} />
          <XMentionsSection competitor={competitor} />
          <XPeopleSection competitor={competitor} />
          <XAllPostsSection competitor={competitor} />
          <XLimitsSection competitor={competitor} />
        </>
      )}
    </section>
  )
}
