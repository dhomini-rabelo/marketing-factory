import type { XCompetitor } from '@/api/models/x'
import { XGroupCutPicker } from '@/pages/x/components/competitor/performance/x-group-cut-picker'
import { XGroupTable } from '@/pages/x/components/competitor/performance/x-group-table'
import { XLinkDestination } from '@/pages/x/components/competitor/performance/x-link-destination'
import { XYearQuarters } from '@/pages/x/components/competitor/performance/x-year-quarters'
import { useXGroupCut } from '@/pages/x/hooks/use-x-group-cut'
import { XGroupCut } from '@/pages/x/utils/x-groups'

type XPerformanceSectionProps = {
  competitor: XCompetitor
  hasYear?: boolean
}

export function XPerformanceSection({ competitor, hasYear = true }: XPerformanceSectionProps) {
  const { state, actions } = useXGroupCut(competitor.name)

  return (
    <section aria-label="O que rende e o que não rende" className="grid gap-3">
      <h3 className="text-base font-bold">O que rende e o que não rende</h3>
      <XGroupCutPicker cut={state.cut} onSelect={actions.selectCut} />
      <XGroupTable competitor={competitor} cut={state.cut} />
      {state.cut === XGroupCut.DESTINATION && <XLinkDestination competitor={competitor} />}
      {hasYear && <XYearQuarters competitor={competitor} />}
    </section>
  )
}
