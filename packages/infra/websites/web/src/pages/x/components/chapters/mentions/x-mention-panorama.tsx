import { X_TABLE_HEAD_CELL_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { XTableCard } from '@/pages/x/components/common/x-table-card'
import { Fragment, useState } from 'react'
import { XMentionGroup, XStage, XStageStatus, type XCompetitor } from '@/api/models/x'
import { XSpeakerInterest, type XMention } from '@/api/models/x-competitor'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XMentionSearches } from '@/pages/x/components/chapters/mentions/x-mention-searches'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { X_INTEREST_LABELS } from '@/pages/x/utils/x-labels'
import type { XMentionEntry } from '@/pages/x/utils/x-mention-groups'

type XMentionPanoramaProps = {
  competitors: XCompetitor[]
  entries: XMentionEntry[]
}

type XPanoramaColumn = {
  id: string
  title: string
  indicator: string
  stages: XStage[]
  matches: (entry: XMentionEntry) => boolean
}

const GROUP_TITLES: Record<XMentionGroup, string> = {
  [XMentionGroup.COMPLAINTS]: 'Queixas',
  [XMentionGroup.SWITCHES]: 'Trocas',
  [XMentionGroup.COMPARISONS]: 'Comparações',
  [XMentionGroup.REQUESTS]: 'Pedidos e dúvidas',
  [XMentionGroup.PRAISE]: 'Elogios',
  [XMentionGroup.ONLY_MENTIONS]: 'Só citam',
}

const COLUMNS: XPanoramaColumn[] = [
  ...Object.entries(GROUP_TITLES).map(([group, title]) => ({
    id: group,
    title,
    indicator: `mentions/group/${group}`,
    stages:
      group === XMentionGroup.SWITCHES
        ? [XStage.MENTIONS, XStage.REPUTATION]
        : [XStage.MENTIONS],
    matches: (entry: XMentionEntry) => entry.group === group,
  })),
  ...Object.values(XSpeakerInterest).map((interest) => ({
    id: interest,
    title: capitalize(X_INTEREST_LABELS[interest]),
    indicator: `mentions/interest/${interest}`,
    stages: [XStage.MENTIONS, XStage.REPUTATION],
    matches: (entry: XMentionEntry) => entry.mention.speaker?.interest === interest,
  })),
]

export function XMentionPanorama({ competitors, entries }: XMentionPanoramaProps) {
  const { indicators } = useXRound()
  const [openCompany, setOpenCompany] = useState<string | null>(null)
  const rows = competitors.filter(
    (competitor) => competitor.mentions.length > 0 || competitor.mentionSearches.length > 0,
  )

  if (rows.length === 0) {
    return null
  }

  function readCell(competitor: XCompetitor, column: XPanoramaColumn) {
    const key = buildXCompetitorKey(competitor.name, column.indicator)
    const value = indicators?.indicators.find((item) => item.key === key)?.value

    if (typeof value === 'number') {
      return { key, text: null }
    }

    const found = entries.filter(
      (entry) => entry.competitor.name === competitor.name && column.matches(entry),
    ).length
    const isInterrupted = column.stages.some(
      (stage) => competitor.stages[stage] === XStageStatus.INTERRUPTED,
    )

    return found > 0 && isInterrupted
      ? { key, text: `${found} (leitura interrompida)` }
      : null
  }

  const columns = indicators
    ? COLUMNS.filter((column) => rows.some((competitor) => readCell(competitor, column)))
    : []
  const countUnchecked = (mentions: XMention[]) =>
    mentions.filter((mention) => mention.speaker === null).length
  const showsUnchecked = rows.some((competitor) => countUnchecked(competitor.mentions) > 0)
  const span = columns.length + (showsUnchecked ? 3 : 2)

  return (
    <XTableCard>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[12.5px]">
          <caption className="pb-2 text-left text-[15px] font-bold">Panorama</caption>
          <thead>
            <tr>
              {['Empresa', 'Menções', ...columns.map((column) => column.title)].map((title) => (
                <th key={title} scope="col" className={X_TABLE_HEAD_CELL_CLASS_NAME}>
                  {title}
                </th>
              ))}
              {showsUnchecked && (
                <th scope="col" className={X_TABLE_HEAD_CELL_CLASS_NAME}>
                  Interesse não conferido
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((competitor) => {
              const { name, mentions, mentionSearches } = competitor
              const isOpen = openCompany === name

              return (
                <Fragment key={name}>
                  <tr className="border-t border-line">
                    <th scope="row" className="py-2 pr-2">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenCompany(isOpen ? null : name)}
                        className="text-left font-semibold text-brand underline"
                      >
                        {name}
                        <span className="sr-only">, buscas feitas</span>
                      </button>
                    </th>
                    <td className="py-2 pr-2">{mentions.length || 'nenhuma lida'}</td>
                    {columns.map((column) => {
                      const cell = readCell(competitor, column)

                      return (
                        <td key={column.id} className="py-2 pr-2">
                          {!cell ? (
                            <span className="text-ink-3">não conferido</span>
                          ) : (
                            (cell.text ?? <XIndicatorValue indicatorKey={cell.key} />)
                          )}
                        </td>
                      )
                    })}
                    {showsUnchecked && (
                      <td className="py-2 pr-2">
                        {mentions.length ? countUnchecked(mentions) : 'nenhuma lida'}
                      </td>
                    )}
                  </tr>
                  {isOpen && (
                    <tr>
                      <td colSpan={span} className="pb-3 text-xs text-ink-2">
                        {mentionSearches.length > 0 ? (
                          <XMentionSearches searches={mentionSearches} />
                        ) : (
                          'Nenhuma busca registrada.'
                        )}
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
    </XTableCard>
  )
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
