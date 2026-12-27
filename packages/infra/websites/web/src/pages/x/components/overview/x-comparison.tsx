import { cn } from '@/layout/utils/styles'
import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { XTableCard } from '@/pages/x/components/common/x-table-card'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { DataTable } from '@/layout/components/research/data-table'
import { XComparisonPosts } from '@/pages/x/components/overview/x-comparison-posts'
import { XComparisonRow } from '@/pages/x/components/overview/x-comparison-row'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { X_CHANGE_NOTE } from '@/pages/x/utils/format-x-number'

const TITLE = 'As empresas lado a lado'

const COLUMNS = [
  'Empresa',
  'Posts por semana',
  'Pessoas ativas',
  'Menções',
  'Principal queixa',
  'Resposta pública',
  'Detalhe',
]

export function XComparison() {
  const { round, indicators } = useXRound()
  const unread = round.missing.competitors.filter((item) => !item.stages).map(({ name }) => name)
  const note = indicators?.previousRoundId ? X_CHANGE_NOTE : undefined
  const unreadNote = unread.length > 0 && (
    <p className="text-[13px] text-ink-2">Ainda não lidas: {unread.join(', ')}</p>
  )

  return (
    <section aria-label={TITLE}>
      <ChapterPart id="x-visao-empresas" title={TITLE} note={note}>
        {round.competitors.length === 0 ? (
          <div className={cn(X_EMPTY_CARD_CLASS_NAME, 'grid gap-1')}>
            <p>Nenhuma empresa lida ainda.</p>
            {unreadNote}
          </div>
        ) : (
          <XTableCard>
            <DataTable label="Tabela das empresas" columns={COLUMNS} hasActionColumn isStackedOnMobile>
              {round.competitors.map((competitor) => (
                <XComparisonRow key={competitor.name} competitor={competitor} />
              ))}
            </DataTable>
            {unreadNote}
          </XTableCard>
        )}
        <XComparisonPosts />
      </ChapterPart>
    </section>
  )
}
