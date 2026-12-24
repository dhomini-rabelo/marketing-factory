import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { ValueBar } from '@/pages/seo/components/seo-tab/value-bar'
import { BrandStatementsTable } from '@/pages/youtube/components/overview/brand-mentions/brand-statements-table'
import { StatementList } from '@/pages/youtube/components/overview/brand-mentions/statement-list'
import { BlockPart } from '@/pages/youtube/components/overview/detail-lists/block-part'
import { ListDialogButton } from '@/pages/youtube/components/overview/detail-lists/list-dialog-button'
import { ResearchNotes } from '@/pages/youtube/components/research-notes'
import { countBy } from '@/pages/youtube/utils/count-by'
import type { YoutubeBlockProps } from '@/pages/youtube/utils/youtube-block'

const VISIBLE_TOPICS = 10

export function BrandMentionsBlock({ research }: YoutubeBlockProps) {
  const { statements, videos, notes } = research
  const topics = countBy(statements, (statement) => statement.topic)
  const maxTopic = topics[0]?.count ?? 0
  const competitorNames = research.competitors.map((competitor) => competitor.name)

  return (
    <OverviewSection position={8} title="O que dizem das marcas" note="afirmações tiradas dos vídeos de terceiros">
      {statements.length === 0 ? (
        <p className="border-t border-line px-4 py-3 text-[13px] text-ink-3">Nenhuma fala sobre as marcas na pesquisa.</p>
      ) : (
        <>
          <BlockPart title="Falas por marca e assunto" note="é o que disse quem fez o vídeo; não testamos, e preços e limites mudam">
            <BrandStatementsTable research={research} />
            <div className="border-t border-line px-4 py-2">
              <ListDialogButton label={`ver todas as ${formatNumber(statements.length)} falas`} title="Todas as falas">
                <StatementList statements={statements} videos={videos} competitorNames={competitorNames} />
              </ListDialogButton>
            </div>
          </BlockPart>
          <BlockPart title="Assuntos mais falados" note="número de falas">
            <ul className="grid grid-cols-2 gap-x-8 gap-y-1.5 px-4 pb-4 text-[12.5px]">
              {topics.slice(0, VISIBLE_TOPICS).map((topic) => (
                <li key={topic.key} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2">
                  <span className="first-letter:uppercase">{topic.key}</span>
                  <ValueBar value={topic.count} max={maxTopic} label={formatNumber(topic.count)} />
                  <ListDialogButton label="ler" title={`Falas sobre ${topic.key}`}>
                    <StatementList
                      statements={statements.filter((statement) => statement.topic === topic.key)}
                      videos={videos}
                      competitorNames={competitorNames}
                    />
                  </ListDialogButton>
                </li>
              ))}
            </ul>
          </BlockPart>
        </>
      )}
      {notes.allBrands.length > 0 && (
        <BlockPart title="O que vale para todas">
          <ResearchNotes notes={notes.allBrands} className="px-4 pb-4" />
        </BlockPart>
      )}
    </OverviewSection>
  )
}
