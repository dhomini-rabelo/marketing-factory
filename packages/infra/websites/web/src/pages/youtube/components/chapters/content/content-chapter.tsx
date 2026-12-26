import type { YoutubeResearch } from '@/api/models/youtube-research'
import { OfficialTopVideos } from '@/pages/youtube/components/chapters/content/official-top-videos'
import { ThemesTable } from '@/pages/youtube/components/chapters/content/themes-table'
import { VideoExplorer } from '@/pages/youtube/components/chapters/content/video-explorer'
import { VideoFormatTables } from '@/pages/youtube/components/chapters/content/video-format-tables'
import { ChapterOpening } from '@/layout/components/research/chapter-opening'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { ChapterSection } from '@/layout/components/research/chapter-section'
import { FindingPair } from '@/layout/components/research/finding-pair'
import type { ChapterPartLink } from '@/layout/utils/research/research-scope'
import { OPEN_ROW_NOTE } from '@/layout/utils/research/research-labels'
import { buildYoutubeResearchScope } from '@/pages/youtube/utils/youtube-research-scope'

const CONTENT_PARTS: ChapterPartLink[] = [
  { id: 'conteudo-construcao', label: 'Como são feitos os que rendem' },
  { id: 'conteudo-assuntos', label: 'Assuntos' },
  { id: 'conteudo-formatos', label: 'Formatos' },
  { id: 'conteudo-videos', label: 'Vídeos lidos' },
]

export function ContentChapter({ research }: { research: YoutubeResearch }) {
  const { content } = research.chapters
  const themes = research.topics ? undefined : content.themes
  const videosTitle = research.topics ? 'Vídeos das marcas' : 'Vídeos lidos'
  const parts = CONTENT_PARTS.filter((part) => themes || part.id !== 'conteudo-assuntos').map((part) =>
    part.id === 'conteudo-videos' ? { ...part, label: videosTitle } : part,
  )

  return (
    <ChapterSection chapterId="content" scope={buildYoutubeResearchScope(research.homeMarket)}>
      <ChapterOpening opening={content.opening} parts={parts} />
      <ChapterPart id="conteudo-construcao" title="Como são feitos os que rendem">
        <FindingPair findings={content.construction} />
      </ChapterPart>
      {themes && (
        <ChapterPart id="conteudo-assuntos" title="Assuntos" note={OPEN_ROW_NOTE}>
          <ThemesTable themes={themes} />
        </ChapterPart>
      )}
      <ChapterPart id="conteudo-formatos" title="Formatos">
        <FindingPair findings={content.formats} />
        <VideoFormatTables
          videoTypes={research.videoTypes}
          videos={research.videos}
          collectedAt={research.collectedAt}
        />
      </ChapterPart>
      <ChapterPart
        id="conteudo-videos"
        title={videosTitle}
        note="dos concorrentes, só a aba de vídeos de cada canal, sem Shorts nem transmissões · datas aproximadas"
      >
        <OfficialTopVideos competitors={research.competitors} />
        {!research.topics && <VideoExplorer videos={research.videos} />}
      </ChapterPart>
    </ChapterSection>
  )
}
