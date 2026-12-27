import { XChapter } from '@/pages/x/components/chapters/x-chapter'
import { XPostsBlocks } from '@/pages/x/components/chapters/posts/x-posts-blocks'
import { XAudience } from '@/pages/x/components/overview/x-audience'
import { XPerformance } from '@/pages/x/components/overview/x-performance'
import { useXRound } from '@/pages/x/contexts/x-round-context'

export function XPostsChapter() {
  const { round } = useXRound()

  return (
    <XChapter id="posts">
      <XPostsBlocks
        competitors={round.competitors}
        promiseGap={round.synthesis?.promiseGap}
        yieldsAcrossCompanies={<XPerformance />}
        repliesAcrossCompanies={<XAudience />}
      />
    </XChapter>
  )
}
