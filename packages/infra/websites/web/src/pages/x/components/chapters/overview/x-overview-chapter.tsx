import { XChapter } from '@/pages/x/components/chapters/x-chapter'
import { XCollectionAbout } from '@/pages/x/components/overview/x-collection-about'
import { XComparison } from '@/pages/x/components/overview/x-comparison'
import { XLearned } from '@/pages/x/components/overview/x-learned'

export function XOverviewChapter() {
  return (
    <XChapter id="overview">
      <XLearned />
      <XComparison />
      <XCollectionAbout />
    </XChapter>
  )
}
