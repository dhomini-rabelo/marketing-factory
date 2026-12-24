import type { YoutubeResearch } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { BrandStatementsTable } from '@/pages/youtube/components/chapters/competitors/brand-statements-table'
import { StatementList } from '@/pages/youtube/components/chapters/competitors/statement-list'
import { ListDialogButton } from '@/pages/youtube/components/overview/detail-lists/list-dialog-button'

export function BrandStatementsExplorer({ research }: { research: YoutubeResearch }) {
  const { statements, videos } = research

  if (statements.length === 0) return <p className="text-[12.5px] text-ink-3">Nenhuma fala sobre as marcas na pesquisa.</p>

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-3 bg-card p-3 shadow-1">
      <p className="text-[12.5px] text-ink-2">É o que disse quem fez o vídeo. Não testamos, e preços e limites mudam.</p>
      <div role="region" aria-label="Falas por marca e tipo" tabIndex={0} className="min-w-0 overflow-x-auto">
        <BrandStatementsTable research={research} />
      </div>
      <div>
        <ListDialogButton label={`ver todas as ${formatNumber(statements.length)} falas`} title="Todas as falas">
          <StatementList statements={statements} videos={videos} />
        </ListDialogButton>
      </div>
    </div>
  )
}
