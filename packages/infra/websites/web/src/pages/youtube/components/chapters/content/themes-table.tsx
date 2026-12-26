import type { ContentChapter } from '@/api/models/youtube-research-chapters'
import { EvidenceTable } from '@/layout/components/research/evidence-table'
import { useResearchScope } from '@/layout/contexts/research-scope-context'
import { CERTAINTY_LABELS } from '@/layout/utils/research/research-labels'
import { formatMarket } from '@/layout/utils/research/research-scope'
import { THEME_DIRECTION_LABELS } from '@/pages/youtube/utils/study-labels'

export function ThemesTable({ themes }: { themes: NonNullable<ContentChapter['themes']> }) {
  const { markets } = useResearchScope()
  const rows = themes.map((theme) => ({
    id: theme.id,
    cells: [
      theme.theme,
      THEME_DIRECTION_LABELS[theme.direction],
      formatMarket(markets, theme.market),
      theme.reading,
      CERTAINTY_LABELS[theme.certainty],
    ],
    evidences: theme.evidences,
  }))

  return <EvidenceTable label="Assuntos" columns={['Assunto', 'Direção', 'Mercado', 'Leitura', 'Certeza']} rows={rows} />
}
