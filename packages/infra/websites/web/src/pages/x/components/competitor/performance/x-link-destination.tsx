import type { XCompetitor } from '@/api/models/x'
import { XStage } from '@/api/models/x'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XCompactPostList } from '@/pages/x/components/competitor/performance/x-compact-post-list'
import { XPlacementLine } from '@/pages/x/components/competitor/performance/x-placement-line'
import { listXOffers } from '@/pages/x/utils/x-groups'

type XLinkDestinationProps = {
  competitor: XCompetitor
}

export function XLinkDestination({ competitor }: XLinkDestinationProps) {
  const offers = listXOffers(competitor.posts)

  return (
    <div className="grid gap-2">
      <XPlacementLine competitor={competitor} />
      <h4 className="font-bold">Ofertas citadas</h4>
      {offers.length === 0 && (
        <XReason
          field="offers"
          isCard
          stage={competitor.stages[XStage.INSIDE]}
          limits={competitor.limits}
        />
      )}
      {offers.length > 0 && (
        <div className="rounded-2 bg-card shadow-1">
          {offers.map(({ offer, posts }) => (
            <XDetails key={offer} summary={`${offer} · posts: ${posts.length}`}>
              <XCompactPostList posts={posts} />
            </XDetails>
          ))}
        </div>
      )}
    </div>
  )
}
