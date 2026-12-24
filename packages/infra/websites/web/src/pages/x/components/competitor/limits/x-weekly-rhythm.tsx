import { type XCompetitor, XStage, XStageStatus } from '@/api/models/x'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XWeekColumn } from '@/pages/x/components/competitor/limits/x-week-column'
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
    <div className="grid min-w-0 gap-2">
      <h4 className="font-bold">Ritmo</h4>
      {(!isRead || hasXGap('recent', stage, limits)) && (
        <XReason field="recent" stage={stage} limits={limits} />
      )}
      {!recent.isContinuous && <p>não calculado, a lista do X pulou posts</p>}
      {recent.isContinuous && (
        <p>
          Posts por semana:{' '}
          <XIndicatorValue
            indicatorKey={buildXCompetitorKey(name, 'postsPerWeek')}
            isFocusTarget={false}
          />
        </p>
      )}
      {weeks.length > 0 && (
        <ul
          aria-label="Posts em cada semana"
          className="flex flex-row-reverse justify-end gap-1 overflow-x-auto"
        >
          {weeks.map((week) => (
            <XWeekColumn key={week.end} week={week} highest={highest} />
          ))}
        </ul>
      )}
      {weeks.some((week) => week.isIncomplete) && (
        <p aria-hidden className="text-xs text-ink-3">
          * semana incompleta
        </p>
      )}
    </div>
  )
}
