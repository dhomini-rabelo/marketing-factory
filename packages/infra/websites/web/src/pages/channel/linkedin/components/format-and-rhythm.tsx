import { FORMAT_COLORS, FORMAT_LABELS, formatMetric, type CompetitorStats } from '@/pages/channel/linkedin/utils/calculos'
import { BAR_MAX_HEIGHT_PX, MIN_BAR_HEIGHT_PX } from '@/pages/channel/linkedin/utils/rhythm-chart'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { CELL_CLASS, HEAD_CELL_CLASS, NUMBER_CELL_CLASS, NUMBER_HEAD_CELL_CLASS } from '@/pages/seo/utils/table-styles'

type FormatAndRhythmProps = {
  stats: CompetitorStats
}

export function FormatAndRhythm({ stats }: FormatAndRhythmProps) {
  const total = stats.authorialPosts.length
  const busiestDayCount = Math.max(...stats.weekdays.map((weekday) => weekday.count), 1)

  return (
    <OverviewSection position={3} title="Formato e ritmo" note="quantos posts de cada formato, o que cada um rende e em que dia da semana publica">
      <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 px-5 pb-5 pt-1">
        <div>
          <div className="flex h-3 overflow-hidden rounded-1 bg-line">
            {stats.formats.map((formatStat) => (
              <i
                key={formatStat.format}
                title={`${FORMAT_LABELS[formatStat.format]}: ${formatStat.count}`}
                className="block h-full"
                style={{ width: `${(formatStat.count / total) * 100}%`, backgroundColor: FORMAT_COLORS[formatStat.format] }}
              />
            ))}
          </div>
          <table className="mt-2 w-full border-collapse text-[13px]">
            <thead>
              <tr>
                <th scope="col" className={HEAD_CELL_CLASS}>Formato</th>
                <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Posts</th>
                <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Reações por post</th>
              </tr>
            </thead>
            <tbody>
              {stats.formats.map((formatStat) => (
                <tr key={formatStat.format}>
                  <td className={CELL_CLASS}>
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <i className="block size-2.5 rounded-full" style={{ backgroundColor: FORMAT_COLORS[formatStat.format] }} />
                      {FORMAT_LABELS[formatStat.format]}
                    </span>
                  </td>
                  <td className={NUMBER_CELL_CLASS}>{formatStat.count}</td>
                  <td className={NUMBER_CELL_CLASS}>
                    {formatStat.averageReactions === null ? 'não aparece' : formatMetric(Math.round(formatStat.averageReactions))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <h4 className="text-[11.5px] font-bold text-ink-3">Posts por dia da semana</h4>
          <div className="mt-2 flex items-end gap-2" style={{ height: BAR_MAX_HEIGHT_PX + 36 }}>
            {stats.weekdays.map((weekday) => (
              <div key={weekday.label} className="flex flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[12px] font-bold tabular-nums">{weekday.count}</span>
                <i
                  className="block w-full rounded-t-1 bg-brand"
                  style={{
                    height: Math.max((weekday.count / busiestDayCount) * BAR_MAX_HEIGHT_PX, MIN_BAR_HEIGHT_PX),
                    opacity: weekday.count === 0 ? 0.2 : 1,
                  }}
                />
                <span className="text-[11.5px] text-ink-3">{weekday.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </OverviewSection>
  )
}
