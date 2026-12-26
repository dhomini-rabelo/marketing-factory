import { XAudience } from '@/pages/x/components/overview/x-audience'
import { XCollectionAbout } from '@/pages/x/components/overview/x-collection-about'
import { XComparison } from '@/pages/x/components/overview/x-comparison'
import { XLearned } from '@/pages/x/components/overview/x-learned'
import { XPerformance } from '@/pages/x/components/overview/x-performance'
import { XPromises } from '@/pages/x/components/overview/x-promises'
import { XRequests } from '@/pages/x/components/overview/x-requests'
import { XSpaces } from '@/pages/x/components/overview/x-spaces'

export function XOverviewTab() {
  return (
    <section aria-label="Visão geral" className="grid min-w-0 gap-7">
      <XLearned />
      <XComparison />
      <XPromises />
      <XPerformance />
      <XAudience />
      <XRequests />
      <XSpaces />
      <XCollectionAbout />
    </section>
  )
}
