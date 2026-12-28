import type { SeoRoundSummary } from '@/api/models/seo'
import type { RoundOption } from '@/layout/components/research/round-select'
import { formatSeoDate } from '@/pages/seo/utils/format-seo-date'
import { SEO_STATUS_LABELS, SEO_TOOL_LABELS } from '@/pages/seo/utils/seo-labels'

export function buildSeoRoundOptions(rounds: SeoRoundSummary[]): RoundOption[] {
  return rounds.map((round) => ({
    id: round.id,
    label: [
      `Rodada ${round.number} de ${rounds.length}`,
      ...(round.isLatest ? ['a última'] : []),
      formatSeoDate(round.collectedAt),
      SEO_TOOL_LABELS[round.tool],
      SEO_STATUS_LABELS[round.status],
    ].join(' · '),
  }))
}
