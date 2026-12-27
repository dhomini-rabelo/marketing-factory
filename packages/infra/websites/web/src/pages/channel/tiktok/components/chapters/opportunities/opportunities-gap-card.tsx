import { TiktokGapMissing, type TiktokGap, type TiktokMarket } from '@/api/models/tiktok-round-data'
import { ExampleLine } from '@/pages/channel/tiktok/components/shared/example-line'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { listAnnotatedItems } from '@/pages/channel/tiktok/utils/annotated-items'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { describeContentCoverage, readContentCoverage } from '@/pages/channel/tiktok/utils/cross-reading'
import { MARKET_LABELS } from '@/pages/channel/tiktok/utils/markets'
import { isExample } from '@/pages/channel/tiktok/utils/round-values'

const MISSING_LABELS: Record<TiktokGapMissing, string> = {
  [TiktokGapMissing.PROMISE]: 'falta promessa',
  [TiktokGapMissing.CONTENT]: 'falta conteúdo',
}

const ALL_EXAMPLE_TEXT = 'itens anotados inventados.'
const PART_EXAMPLE_TEXT = 'parte dos itens anotados é inventada.'

function ContentBase({ crossReadingId }: { crossReadingId: string }) {
  const { round } = useTiktokRound()
  const row = round.data.opportunities.crossReading.find((candidate) => candidate.id === crossReadingId)

  if (!row) return null

  const evidences = listAnnotatedItems(round.data, row.market).map((item) => item.evidence)
  const hasSavedPages = readTiktokPages(round.data) !== null
  const itemsSource = hasSavedPages ? 'no TikTok' : 'nas ferramentas do TikTok'
  const isPartlyReal = hasSavedPages && !evidences.every(isExample)

  return (
    <>
      <p className="text-[11.5px] text-ink-3">
        Base: itens anotados {itemsSource}: {describeContentCoverage(readContentCoverage(round.data, row))}
      </p>
      <ExampleLine evidences={evidences}>{isPartlyReal ? PART_EXAMPLE_TEXT : ALL_EXAMPLE_TEXT}</ExampleLine>
    </>
  )
}

type OpportunitiesGapCardProps = {
  gap: TiktokGap
  market: TiktokMarket | null
}

export function OpportunitiesGapCard({ gap, market }: OpportunitiesGapCardProps) {
  return (
    <article aria-label={gap.title} className="grid content-start gap-2 rounded-3 bg-card p-3.5 shadow-1">
      <span className="justify-self-start rounded-full bg-code-bg px-2 py-0.5 text-[10.5px] font-bold">
        {MISSING_LABELS[gap.missing]}
      </span>
      <h4 className="text-[14px] font-bold leading-snug">{gap.title}</h4>
      <dl className="grid gap-1.5 text-[12.5px] leading-snug">
        {[
          ['Dor', market ? `${gap.pain} · ${MARKET_LABELS[market]}` : gap.pain],
          ['Onde foi procurado', gap.searchedIn],
          ['O que confirmaria', gap.wouldConfirm],
          ['Quem pode conferir', gap.whoCanCheck],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-[11px] font-bold uppercase text-ink-3">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {gap.missing === TiktokGapMissing.PROMISE && (
        <span className="justify-self-start">
          <SourceMark kind="web" />
        </span>
      )}
      {gap.missing === TiktokGapMissing.CONTENT && <ContentBase crossReadingId={gap.crossReadingId} />}
    </article>
  )
}
