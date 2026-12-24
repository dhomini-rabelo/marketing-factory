import { XReason } from '@/pages/x/components/common/x-reason'
import { XSeal } from '@/pages/x/components/common/x-seal'
import { XConclusionCard } from '@/pages/x/components/overview/x-conclusion-card'
import { XOverviewSection } from '@/pages/x/components/overview/x-overview-section'
import { useXRound } from '@/pages/x/contexts/x-round-context'

const TITLE = 'O que aprendemos'
const MAX_CONCLUSIONS = 6

export function XLearned() {
  const { round } = useXRound()

  if (!round.synthesis) {
    return (
      <XOverviewSection title={TITLE}>
        <p className="text-ink-2">As conclusões entram quando a coleta terminar</p>
      </XOverviewSection>
    )
  }

  const conclusions = round.synthesis.conclusions.slice(0, MAX_CONCLUSIONS)

  return (
    <XOverviewSection title={TITLE} seal={<XSeal kind="reading" />}>
      {conclusions.length === 0 && <XReason field="conclusions" />}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {conclusions.map((conclusion) => (
          <XConclusionCard key={conclusion.title} conclusion={conclusion} />
        ))}
      </div>
    </XOverviewSection>
  )
}
