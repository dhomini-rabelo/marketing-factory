import type { ContentChapter } from '@/api/models/youtube-research-chapters'
import { EvidenceTable } from '@/layout/components/research/evidence-table'
import { CERTAINTY_LABELS } from '@/layout/utils/research/research-labels'
import { EVIDENCE_MARKET_LABELS, THEME_DIRECTION_LABELS } from '@/pages/youtube/utils/study-labels'

export function ThemesTable({ themes }: { themes: ContentChapter['themes'] }) {
  const rows = themes.map((theme) => ({
    id: theme.id,
    cells: [
      theme.theme,
      THEME_DIRECTION_LABELS[theme.direction],
      EVIDENCE_MARKET_LABELS[theme.market],
      theme.reading,
      CERTAINTY_LABELS[theme.certainty],
    ],
    evidences: theme.evidences,
  }))

  return <EvidenceTable label="Assuntos" columns={['Assunto', 'Direção', 'Mercado', 'Leitura', 'Certeza']} rows={rows} />
}
