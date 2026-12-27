import { CompetitorsPostList } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-post-list'
import {
  describeAboveNormalFinding,
  describeWithoutViews,
} from '@/pages/channel/tiktok/components/chapters/competitors/utils/describe-view-findings'
import type { MeasuredProfile } from '@/pages/channel/tiktok/utils/brand-readings'
import { sortByViews } from '@/pages/channel/tiktok/utils/post-groups'

export function CompetitorsAboveNormal({ measured }: { measured: MeasuredProfile }) {
  const { reading, comparison } = measured
  const aboveNormalIds = new Set(comparison.aboveNormalIds)
  const aboveNormal = sortByViews(reading.posts).filter((dated) =>
    aboveNormalIds.has(dated.post.videoId),
  )

  return (
    <div className="grid gap-2">
      <CompetitorsPostList
        title="Fora da curva (3 vezes a mediana ou mais)"
        finding={describeAboveNormalFinding(measured)}
        posts={aboveNormal}
        readDay={reading.readDay}
      />
      {comparison.withoutViewsTotal > 0 && (
        <p className="text-[12px] text-ink-3">
          {describeWithoutViews(comparison.withoutViewsTotal)}
        </p>
      )}
    </div>
  )
}
