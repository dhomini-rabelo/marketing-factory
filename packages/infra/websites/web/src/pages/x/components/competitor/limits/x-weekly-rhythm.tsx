import { type XCompetitor, XStage, XStageStatus } from '@/api/models/x'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XReason } from '@/pages/x/components/common/x-reason'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { listXWeeks } from '@/pages/x/utils/x-limits'
import { hasXGap } from '@/pages/x/utils/x-missing-reason'

type XWeeklyRhythmProps = {
  competitor: XCompetitor
}

export function XWeeklyRhythm({ competitor }: XWeeklyRhythmProps) {
  const { name, recent, stages, limits } = competitor
  const stage = stages[XStage.RECENT]
  const isRead = stage !== XStageStatus.NOT_STARTED
  const weeks = isRead && recent.isContinuous ? listXWeeks(competitor) : []
  const highest = Math.max(1, ...weeks.map((week) => week.count))

  return (
    <div className="grid gap-2">
      <h4 className="font-bold">Ritmo</h4>
      {(!isRead || hasXGap('recent', stage, limits)) && (
        <XReason field="recent" stage={stage} limits={limits} />
      )}
      {!recent.isContinuous && <p>não calculado, a lista do X pulou posts</p>}
      {recent.isContinuous && (
        <p>
          Posts por semana:{' '}
          <XIndicatorValue indicatorKey={buildXCompetitorKey(name, 'postsPerWeek')} />
        </p>
      )}
      {weeks.length > 0 && (
        <ul aria-label="Posts em cada semana" className="grid gap-1 text-sm">
          {weeks.map((week) => (
            <li key={week.end} className="grid gap-0.5">
              <span>
                {formatXDate(week.start)} a {formatXDate(week.end)}: {week.count}
                {week.isIncomplete && <span className="text-ink-2"> (semana incompleta)</span>}
              </span>
              <span
                aria-hidden
                className="h-1.5 rounded-1 bg-brand"
                style={{ width: `${(week.count / highest) * 100}%` }}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
