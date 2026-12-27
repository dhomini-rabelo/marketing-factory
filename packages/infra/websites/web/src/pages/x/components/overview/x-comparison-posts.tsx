import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXCount } from '@/pages/x/utils/format-x-number'
import { listXAccountPosts } from '@/pages/x/utils/x-comparison'
import { formatXRecentPeriod } from '@/pages/x/utils/x-recent-period'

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

  const describeAccount = ({ name, posts }: (typeof accounts)[number]) => {
    const competitor = round.competitors.find((item) => item.name === name)
    const period = competitor && formatXRecentPeriod(competitor)

    return `${name} ${formatXCount(posts)}${period ? `, ${period}` : ''}`
  }

  return (
    <p className="rounded-3 bg-card px-3.5 py-3 text-xs text-ink-2 shadow-1">
      Posts próprios que entram na conta (sem respostas, reposts e os dos últimos 7 dias):{' '}
      {accounts.map(describeAccount).join('; ')}. Total: {formatXCount(total)}.
    </p>
  )
}
