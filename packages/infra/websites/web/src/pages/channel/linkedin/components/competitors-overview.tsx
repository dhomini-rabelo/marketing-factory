import { ROLE_KEYS } from '@/layout/utils/competitor-analysis/keys'
import { FORMAT_COLORS, FORMAT_LABELS, NOT_SHOWN, computeStats, formatDecimal, formatMetric } from '@/pages/channel/linkedin/utils/calculos'
import type { CompetitorEntry } from '@/pages/channel/linkedin/utils/competitor-entries'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { CELL_CLASS, HEAD_CELL_CLASS, NUMBER_CELL_CLASS, NUMBER_HEAD_CELL_CLASS } from '@/pages/seo/utils/table-styles'

type CompetitorsOverviewProps = {
  entries: CompetitorEntry[]
}

export function CompetitorsOverview({ entries }: CompetitorsOverviewProps) {
  return (
    <OverviewSection position={1} title="Comparativo dos concorrentes" note="lado a lado, calculado dos posts lidos nos últimos 90 dias">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr>
              <th scope="col" className={HEAD_CELL_CLASS}>Concorrente</th>
              <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Seguidores</th>
              <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Posts autorais</th>
              <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Posts por semana</th>
              <th scope="col" className={HEAD_CELL_CLASS}>Formatos</th>
              <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Reações por post</th>
              <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>% dos seguidores</th>
              <th scope="col" className={HEAD_CELL_CLASS}>Dias mais usados</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => {
              const stats = computeStats(entry.data)
              const roleLabel = ROLE_KEYS.find((item) => item.key === entry.role)?.label
              const busiestDays = stats.weekdays.filter((weekday) => weekday.count >= 3).map((weekday) => weekday.label)
              return (
                <tr key={entry.key} data-competitor={entry.label}>
                  <td className={`${CELL_CLASS} font-semibold`}>
                    {entry.label}
                    {roleLabel && (
                      <span className="ml-1.5 rounded-full border border-line px-[7px] py-[3px] text-[10.5px] font-semibold leading-none text-ink-3">
                        {roleLabel}
                      </span>
                    )}
                  </td>
                  <td className={NUMBER_CELL_CLASS}>{formatMetric(entry.data.followers)}</td>
                  <td className={NUMBER_CELL_CLASS}>{stats.authorialPosts.length}</td>
                  <td className={NUMBER_CELL_CLASS}>{formatDecimal(stats.postsPerWeek)}</td>
                  <td className={CELL_CLASS}>
                    <div className="flex h-3 min-w-[200px] overflow-hidden rounded-1 bg-line">
                      {stats.formats.map((formatStat) => (
                        <i
                          key={formatStat.format}
                          title={`${FORMAT_LABELS[formatStat.format]}: ${formatStat.count}`}
                          className="block h-full"
                          style={{
                            width: `${(formatStat.count / stats.authorialPosts.length) * 100}%`,
                            backgroundColor: FORMAT_COLORS[formatStat.format],
                          }}
                        />
                      ))}
                    </div>
                    <span className="mt-0.5 block text-[11px] text-ink-3">
                      {stats.formats.slice(0, 3).map((formatStat) => `${formatStat.count} ${FORMAT_LABELS[formatStat.format].toLowerCase()}`).join(' · ')}
                    </span>
                  </td>
                  <td className={NUMBER_CELL_CLASS}>
                    {stats.averageReactions === null ? NOT_SHOWN : formatMetric(Math.round(stats.averageReactions))}
                  </td>
                  <td className={NUMBER_CELL_CLASS}>
                    {stats.averageShareOfFollowers === null ? NOT_SHOWN : `${formatDecimal(stats.averageShareOfFollowers)}%`}
                  </td>
                  <td className={CELL_CLASS}>{busiestDays.join(', ')}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </OverviewSection>
  )
}
