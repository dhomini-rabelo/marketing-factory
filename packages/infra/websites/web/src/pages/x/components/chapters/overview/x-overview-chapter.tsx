import { XChapter } from '@/pages/x/components/chapters/x-chapter'
import { XCollectionAbout } from '@/pages/x/components/overview/x-collection-about'
import { XOverviewQuotes } from '@/pages/x/components/chapters/overview/x-overview-quotes'
import { XComparison } from '@/pages/x/components/overview/x-comparison'
import { XLearned } from '@/pages/x/components/overview/x-learned'

export function XOverviewChapter() {
  return (
    <XChapter id="overview">
      <XLearned />
      <XOverviewQuotes />
      <XComparison />
      <XCollectionAbout />
    </XChapter>
  )
}
