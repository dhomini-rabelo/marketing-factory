import type { XOpening } from '@/api/models/x-competitor'
import { XProofList } from '@/pages/x/components/common/x-proof-list'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { listXEnteringPosts } from '@/pages/x/utils/x-performance'
import { toXEvidence } from '@/pages/x/utils/x-proofs'

type XPerformancePostsProps = {
  opening: XOpening
}

export function XPerformancePosts({ opening }: XPerformancePostsProps) {
  const { round, indicators } = useXRound()
  const accounts = listXEnteringPosts({
    competitors: round.competitors,
    postIndicators: indicators?.posts ?? [],
  }).flatMap((account) => {
    const urls = account.posts.filter((post) => post.opening === opening).map((post) => post.url)

    return urls.length > 0 ? [{ name: account.competitorName, urls }] : []
  })

  return accounts.map(({ name, urls }) => (
    <div key={name} role="group" aria-label={name} className="grid gap-1">
      <p className="text-xs font-semibold text-ink-2">{name}</p>
      <XProofList evidence={toXEvidence(urls)} competitor={name} />
    </div>
  ))
}
