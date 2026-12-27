import { type XCompetitor, type XIndicators, XStage, XStageStatus } from '@/api/models/x'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { joinNames } from '@/pages/x/utils/x-chapter-gaps'
import { X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'
import { explainXMissing } from '@/pages/x/utils/x-missing-reason'
import { formatXMonth, listXMentionMonths, type XMentionMonth } from '@/pages/x/utils/x-moments'

type XMentionsByMonthProps = {
  competitors: XCompetitor[]
}

function wereMentionsRead(competitor: XCompetitor): boolean {
  return competitor.stages[XStage.MENTIONS] === XStageStatus.DONE
}

function XMonthBars({ months, highest }: { months: XMentionMonth[]; highest: number }) {
  return (
    <ul className="grid gap-1">
      {months.map(({ month, key, value, hasIndicator }) => (
        <li key={month} className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-2">
          <span className="text-xs text-ink-2">{formatXMonth(month)}</span>
          <span aria-hidden>
            <span
              className="block h-2.5 rounded-full bg-brand"
              style={{ width: `${((value ?? 0) * 100) / highest}%` }}
            />
          </span>
          <span className="min-w-8 text-right text-[13px] font-bold">
            {hasIndicator ? <XIndicatorValue indicatorKey={key} isFocusTarget={false} /> : value}
          </span>
        </li>
      ))}
    </ul>
  )
}

function XCompanyMonths({
  competitors,
  indicators,
}: XMentionsByMonthProps & { indicators: XIndicators }) {
  const companies = competitors.map((competitor) => ({
    competitor,
    months: wereMentionsRead(competitor) ? listXMentionMonths(competitor, indicators) : [],
  }))
  const highest = Math.max(
    1,
    ...companies.flatMap(({ months }) => months.map((month) => month.value ?? 0)),
  )

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 md:grid-cols-2">
      {companies.map(({ competitor, months }) => (
        <div
          key={competitor.name}
          role="group"
          aria-label={`Menções por mês: ${competitor.name}`}
          className="grid grid-cols-[minmax(0,1fr)] content-start gap-2 rounded-2 bg-card px-3.5 py-3 shadow-1"
        >
          <h4 className="font-bold">{competitor.name}</h4>
          {wereMentionsRead(competitor) ? (
            <XMonthBars months={months} highest={highest} />
          ) : (
            <p className="text-[13px] text-ink-2">
              {explainXMissing({ field: 'mentions', stage: competitor.stages[XStage.MENTIONS] })}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}

export function XMentionsByMonth({ competitors }: XMentionsByMonthProps) {
  const { indicators, areIndicatorsFailed } = useXRound()
  const cutNames = competitors
    .filter((competitor) =>
      competitor.mentionSearches.some((search) => search.reachedLimit === true),
    )
    .map((competitor) => competitor.name)

  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <h3 className="font-brand text-[18px] font-extrabold">Menções por mês</h3>
      <div className="grid gap-0.5 text-[12px] text-ink-3">
        <p>Conta as menções lidas, não toda a conversa. A leitura tem teto.</p>
        {cutNames.length > 0 && (
          <p>
            Em {joinNames(cutNames)},{' '}
            {cutNames.length > 1 ? 'as buscas tinham' : 'a busca tinha'} mais resultado do que foi
            lido.
          </p>
        )}
      </div>
      {indicators ? (
        <XCompanyMonths competitors={competitors} indicators={indicators} />
      ) : (
        <p className="text-[13px] text-ink-2">
          {areIndicatorsFailed ? X_LOAD_FAILED : 'Carregando…'}
        </p>
      )}
    </section>
  )
}
