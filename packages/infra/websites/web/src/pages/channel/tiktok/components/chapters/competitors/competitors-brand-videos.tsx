import { CompetitorsAboveNormal } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-above-normal'
import { CompetitorsPostList } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-post-list'
import { CompetitorsThemes } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-themes'
import { describeRecentFinding } from '@/pages/channel/tiktok/components/chapters/competitors/utils/describe-recent-finding'
import { describeMostViewedFinding } from '@/pages/channel/tiktok/components/chapters/competitors/utils/describe-view-findings'
import type { MeasuredProfile } from '@/pages/channel/tiktok/utils/brand-readings'
import { sortByViews } from '@/pages/channel/tiktok/utils/post-groups'

const MOST_VIEWED_TOTAL = 5

export function CompetitorsBrandVideos({ measured }: { measured: MeasuredProfile }) {
  const { posts, readDay } = measured.reading
  const readPosts = posts.map((dated) => dated.post)
  const mostViewed = sortByViews(posts).slice(0, MOST_VIEWED_TOTAL)

  return (
    <>
      <CompetitorsThemes posts={readPosts} field="theme" />
      <CompetitorsThemes posts={readPosts} field="format" />
      <div className="grid grid-cols-2 gap-4">
        <CompetitorsPostList
          title="Os mais vistos"
          finding={describeMostViewedFinding(mostViewed)}
          posts={mostViewed}
          readDay={readDay}
        />
        <CompetitorsPostList
          title="Os mais recentes"
          finding={describeRecentFinding(posts[0], measured.rhythm.lastPost !== null)}
          posts={posts}
          readDay={readDay}
        />
      </div>
      <CompetitorsAboveNormal measured={measured} />
    </>
  )
}
