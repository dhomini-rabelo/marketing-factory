import type { XCompetitor } from '@/api/models/x'
import { XLinkPlacement } from '@/api/models/x-competitor'
import { XPlacementCount } from '@/pages/x/components/competitor/performance/x-placement-count'
import { listXOpenedPosts } from '@/pages/x/utils/x-groups'

type XPlacementLineProps = {
  competitor: XCompetitor
}

export function XPlacementLine({ competitor }: XPlacementLineProps) {
  return (
    <p>
      Entre {listXOpenedPosts(competitor.posts).length} posts abertos:{' '}
      <XPlacementCount competitor={competitor} placement={XLinkPlacement.POST} /> com link no post,{' '}
      <XPlacementCount competitor={competitor} placement={XLinkPlacement.FIRST_REPLY} /> na primeira
      resposta
    </p>
  )
}
