import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXCount } from '@/pages/x/utils/format-x-number'
import { listXAccountPosts } from '@/pages/x/utils/x-comparison'

export function XComparisonPosts() {
  const { round, indicators } = useXRound()
  const accounts = listXAccountPosts({
    competitorNames: round.expectedCompetitors.map((competitor) => competitor.name),
    indicators: indicators?.indicators ?? [],
  })

  if (accounts.length === 0) {
    return null
  }

  const total = accounts.reduce((sum, account) => sum + account.posts, 0)

  return (
    <p className="text-xs text-ink-3">
      Posts próprios no período que entram na conta:{' '}
      {accounts.map(({ name, posts }) => `${name} ${formatXCount(posts)}`).join(', ')}. Total:{' '}
      {formatXCount(total)}.
    </p>
  )
}
