import type { TiktokSummary } from '@/api/models/tiktok-round-data'
import { ConclusionCard } from '@/pages/channel/tiktok/components/chapters/summary/conclusion-card'
import { ExampleLine } from '@/pages/channel/tiktok/components/shared/example-line'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const FULL_SUMMARY = 5

export function SummaryConclusions({ summary }: { summary: TiktokSummary }) {
  const { round } = useTiktokRound()
  const absence = describeWebAbsence(round)
  const { conclusions, explanation } = summary

  return (
    <div className="grid gap-2">
      <ExampleLine evidences={conclusions.flatMap((conclusion) => conclusion.evidences)}>
        Há conclusões apoiadas em exemplo; abra as evidências.
      </ExampleLine>
      {conclusions.length === 0 && (
        <p className="text-[12.5px] font-semibold text-attention">{absence}</p>
      )}
      <ol className="grid gap-2">
        {conclusions.map((conclusion, index) => (
          <ConclusionCard key={conclusion.id} position={index + 1} conclusion={conclusion} />
        ))}
      </ol>
      {conclusions.length < FULL_SUMMARY && explanation && <p className="text-[12.5px] text-ink-2">{explanation}</p>}
    </div>
  )
}
