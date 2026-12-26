import type { YoutubeCompetitor, YoutubeResearch } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { DetailSection } from '@/pages/youtube/components/competitor/detail-section'
import { KindCards } from '@/pages/youtube/components/competitor/kind-cards'
import { StatementList } from '@/pages/youtube/components/chapters/competitors/statement-list'
import { STATEMENT_KIND_LABELS } from '@/pages/youtube/utils/youtube-labels'

type StatementsSectionProps = {
  competitor: YoutubeCompetitor
  research: YoutubeResearch
}

export function StatementsSection({ competitor, research }: StatementsSectionProps) {
  const statements = research.statements.filter((statement) => statement.brand === competitor.name)

  return (
    <DetailSection position={5} title="Falas sobre a marca" note={`${formatNumber(statements.length)} falas de quem fez os vídeos, por tipo`}>
      <p className="border-t border-line px-4 py-2 text-[12.5px] text-ink-2">
        São opiniões de quem fez o vídeo. Não testamos as ferramentas, e preços e limites mudam.
      </p>
      {statements.length === 0 ? (
        <p className="border-t border-line px-4 py-3 text-[13px] text-ink-3">Nenhuma fala sobre esta marca nos vídeos lidos.</p>
      ) : (
        <KindCards
          items={statements}
          labels={STATEMENT_KIND_LABELS}
          seeAllLabel="ver todas"
          dialogTitle={`Falas sobre ${competitor.name}`}
          renderList={(items) => (
            <StatementList statements={items} videos={research.videos} isGroupedByBrandAndKind />
          )}
        />
      )}
    </DetailSection>
  )
}
