import { XComparison } from '@/pages/x/components/overview/x-comparison'
import { XLearned } from '@/pages/x/components/overview/x-learned'

export function XOverviewTab() {
  return (
    <section aria-label="Visão geral" className="grid min-w-0 gap-7">
      <XLearned />
      <XComparison />
    </section>
  )
}
