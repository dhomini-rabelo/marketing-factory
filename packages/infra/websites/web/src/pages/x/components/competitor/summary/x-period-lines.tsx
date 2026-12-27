import type { XCompetitor } from '@/api/models/x'
import { XPostSource } from '@/api/models/x-competitor'
import { XReason } from '@/pages/x/components/common/x-reason'
import { formatXDate } from '@/pages/x/utils/format-x-date'

type XPeriodLinesProps = {
  competitor: XCompetitor
}

export function XPeriodLines({ competitor }: XPeriodLinesProps) {
  const { recent, period, posts, stages, limits } = competitor
  const recentCount = posts.filter((post) => post.source === XPostSource.RECENT).length

  return (
    <div className="grid gap-0.5 text-[13px] text-ink-2">
      {recent.start && recent.end ? (
        <p>
          Recentes: {formatXDate(recent.start)} a {formatXDate(recent.end)}, {recentCount} posts
          {recent.reachedLimit && ' · parou no limite'}
          {recent.wasInterrupted && ' · a leitura parou antes do fim'}
        </p>
      ) : (
        <XReason field="recent" stage={stages.recent} limits={limits} />
      )}
      <p>
        Melhores: 12 meses, {formatXDate(period.start)} a {formatXDate(period.end)}
      </p>
    </div>
  )
}
