import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { ContentFormatsParts } from '@/pages/channel/tiktok/components/chapters/content/content-formats-parts'
import { ContentRealParts } from '@/pages/channel/tiktok/components/chapters/content/content-real-parts'
import { ContentThemesParts } from '@/pages/channel/tiktok/components/chapters/content/content-themes-parts'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { ChapterOpening } from '@/pages/channel/tiktok/components/shared/chapter-opening'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'

const SHORTCUTS = [
  { id: 'conteudo-videos', label: 'Vídeos reais' },
  { id: 'conteudo-vetados', label: 'Vídeos vetados' },
  { id: 'conteudo-estudos', label: 'Estudos' },
  { id: 'leitura', label: 'Leitura curta' },
  { id: 'temas', label: 'Temas' },
  { id: 'comunicacao', label: 'Comunicação' },
  { id: 'formatos', label: 'Formatos e resultado' },
  { id: 'anuncios', label: 'Anúncios e vídeos' },
]

export function ContentSection() {
  const { round } = useTiktokRound()

  return (
    <ResearchSection id={TiktokChapterId.CONTENT} title="Conteúdo">
      <ChapterOpening opening={round.data.content.opening} shortcuts={SHORTCUTS} />
      <ContentRealParts />
      <ContentThemesParts />
      <ContentFormatsParts />
    </ResearchSection>
  )
}
