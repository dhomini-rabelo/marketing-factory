import { ContentSearchRow } from '@/pages/channel/tiktok/components/chapters/content/content-search-row'
import { ContentSearchVideos } from '@/pages/channel/tiktok/components/chapters/content/content-search-videos'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { FindingLine } from '@/pages/channel/tiktok/components/shared/finding-line'
import { ReadNote } from '@/pages/channel/tiktok/components/shared/read-note'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { listCategorySearches, listSearchReadDays } from '@/pages/channel/tiktok/utils/category-searches'
import { describeSearchFinding } from '@/pages/channel/tiktok/utils/describe-category-searches'

const COLUMNS = [
  { label: 'Busca', width: 240 },
  { label: 'Idioma', width: 100 },
  { label: 'Quem aparece' },
  { label: 'Formatos' },
  { label: 'Visualizações' },
]

export function ContentSearch() {
  const { round } = useTiktokRound()
  const study = readTiktokPages(round.data)

  if (study === null) return null

  const searches = listCategorySearches(round.data, study)

  return (
    <ChapterPart id="conteudo-busca" title="Busca da categoria" note="o que vê quem procura o assunto no TikTok">
      <FindingLine>{describeSearchFinding(searches)}</FindingLine>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5 rounded-3 bg-card px-4 py-3 shadow-1">
        <WideTable label="Busca da categoria" columns={COLUMNS}>
          {searches.map((search) => (
            <ContentSearchRow key={search.item} search={search} />
          ))}
        </WideTable>
        {searches.map(
          ({ item, term, videos }) =>
            videos !== null && videos.length > 0 && <ContentSearchVideos key={item} term={term} videos={videos} />,
        )}
        <ReadNote readDays={listSearchReadDays(study, searches)}>
          a ordem é a da página salva; outra pessoa pode ver outra ordem.
        </ReadNote>
        {searches.some(({ videos }) => videos !== null && videos.length > 0) && (
          <p className="text-[12px] text-ink-3">
            Mediana: metade dos vídeos teve mais visualizações que esse número e metade teve menos.
          </p>
        )}
      </div>
    </ChapterPart>
  )
}
