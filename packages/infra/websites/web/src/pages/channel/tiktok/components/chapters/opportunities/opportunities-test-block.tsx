import { TiktokTestOrigin, type TiktokTestSuggestion } from '@/api/models/tiktok-round-data'
import { OpportunitiesInspirationQuote } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-inspiration-quote'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { findInspirations } from '@/pages/channel/tiktok/utils/inspirations'
import { MARKET_LABELS } from '@/pages/channel/tiktok/utils/markets'
import { isExample, NOT_INFORMED, readListed } from '@/pages/channel/tiktok/utils/round-values'

const ORIGIN_LABELS: Record<TiktokTestOrigin, string> = {
  [TiktokTestOrigin.PAIN]: 'Dor',
  [TiktokTestOrigin.GAP]: 'Espaço vazio',
}

const NOTHING_NOTED_TEXT = 'nenhum anúncio ou vídeo anotado'
const NOTHING_NOTED_PAGES_TEXT = 'nenhum post, anúncio ou vídeo anotado'

export function OpportunitiesTestBlock({ test }: { test: TiktokTestSuggestion }) {
  const { round } = useTiktokRound()
  const { crossReading, gaps } = round.data.opportunities
  const row = crossReading.find(({ id }) => id === test.from.id)
  const originText = {
    [TiktokTestOrigin.PAIN]: row && `${row.pain} · ${MARKET_LABELS[row.market]}`,
    [TiktokTestOrigin.GAP]: gaps.find(({ id }) => id === test.from.id)?.title,
  }[test.from.type]
  const inspirations = findInspirations(round.data, test.inspiredByIds)
  const emptyText = readTiktokPages(round.data) === null ? NOTHING_NOTED_TEXT : NOTHING_NOTED_PAGES_TEXT
  const fields = [
    [ORIGIN_LABELS[test.from.type], originText ?? NOT_INFORMED],
    ['Formato', test.format],
    ['Tema', test.theme],
    ['Tom', readListed(test.tone)],
    ['Publicações', test.publications],
    ['Comparar', test.metric],
    ['Histórico', test.accountHistory ?? 'sem número próprio da conta'],
    ['Ainda não se sabe', test.unknown],
  ]

  return (
    <div className="grid content-start gap-2 border-t border-line p-3.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <h5 className="text-[11px] font-bold uppercase text-ink-3">Teste para fazer · abertura de exemplo</h5>
        {isExample(test.evidence) && <SourceMark kind="example" />}
      </div>
      <p className="text-[16px] font-bold leading-snug">“{test.openingExample}”</p>
      <dl className="grid grid-cols-[88px_1fr] gap-x-2 gap-y-1 text-[12.5px] leading-snug">
        {fields.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-ink-3">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <h5 className="pt-1 text-[11px] font-bold uppercase text-ink-3">Inspirado em</h5>
      {inspirations.map((inspiration) => (
        <OpportunitiesInspirationQuote key={inspiration.id} inspiration={inspiration} />
      ))}
      {inspirations.length === 0 && (
        <p className="text-[12.5px] font-semibold text-attention">{emptyText}</p>
      )}
    </div>
  )
}
