import type { XCompetitor } from '@/api/models/x'
import { XCoverageList } from '@/pages/x/components/competitor/limits/x-coverage-list'
import { XMissingList } from '@/pages/x/components/competitor/limits/x-missing-list'
import { XSearchCheckLine } from '@/pages/x/components/competitor/limits/x-search-check-line'
import { XWeeklyRhythm } from '@/pages/x/components/competitor/limits/x-weekly-rhythm'

type XLimitsSectionProps = {
  competitor: XCompetitor
}

export function XLimitsSection({ competitor }: XLimitsSectionProps) {
  return (
    <section aria-label="Ritmo e limites" className="grid gap-4">
      <h3 className="text-base font-bold">Ritmo e limites</h3>
      <XWeeklyRhythm competitor={competitor} />
      <XCoverageList competitor={competitor} />
      <XSearchCheckLine searchCheck={competitor.searchCheck} />
      <XMissingList missing={competitor.limits.missing} />
    </section>
  )
}
