import type { YoutubeResearch } from '@/api/models/youtube-research'
import { OfficialTopVideos } from '@/pages/youtube/components/chapters/content/official-top-videos'
import { ThemesTable } from '@/pages/youtube/components/chapters/content/themes-table'
import { VideoExplorer } from '@/pages/youtube/components/chapters/content/video-explorer'
import { VideoFormatTables } from '@/pages/youtube/components/chapters/content/video-format-tables'
import { ChapterOpening } from '@/pages/youtube/components/study/chapter-opening'
import { ChapterPart } from '@/pages/youtube/components/study/chapter-part'
import { ChapterSection } from '@/pages/youtube/components/study/chapter-section'
import { FindingPair } from '@/pages/youtube/components/study/finding-pair'
import type { ChapterPartLink } from '@/pages/youtube/utils/chapters'
import { OPEN_ROW_NOTE } from '@/pages/youtube/utils/study-labels'

const CONTENT_PARTS: ChapterPartLink[] = [
  { id: 'conteudo-construcao', label: 'Como são feitos os que rendem' },
  { id: 'conteudo-assuntos', label: 'Assuntos' },
  { id: 'conteudo-formatos', label: 'Formatos' },
  { id: 'conteudo-videos', label: 'Vídeos lidos' },
]

export function ContentChapter({ research }: { research: YoutubeResearch }) {
  const { content } = research.chapters

  return (
    <ChapterSection chapterId="content">
      <ChapterOpening opening={content.opening} parts={CONTENT_PARTS} />
      <ChapterPart id="conteudo-construcao" title="Como são feitos os que rendem">
        <FindingPair findings={content.construction} />
      </ChapterPart>
      <ChapterPart id="conteudo-assuntos" title="Assuntos" note={OPEN_ROW_NOTE}>
        <ThemesTable themes={content.themes} />
      </ChapterPart>
      <ChapterPart id="conteudo-formatos" title="Formatos">
        <FindingPair findings={content.formats} />
        <VideoFormatTables videoTypes={research.videoTypes} videos={research.videos} />
      </ChapterPart>
      <ChapterPart
        id="conteudo-videos"
        title="Vídeos lidos"
        note="dos concorrentes, só a aba de vídeos de cada canal, sem Shorts nem transmissões · datas aproximadas"
      >
        <OfficialTopVideos competitors={research.competitors} />
        <VideoExplorer videos={research.videos} />
      </ChapterPart>
    </ChapterSection>
  )
}
