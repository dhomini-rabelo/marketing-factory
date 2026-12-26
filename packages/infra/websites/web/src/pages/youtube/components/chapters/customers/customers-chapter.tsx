import type { YoutubeResearch } from '@/api/models/youtube-research'
import { CommentExplorer } from '@/pages/youtube/components/chapters/customers/comment-explorer'
import { VocabularyPair } from '@/pages/youtube/components/chapters/customers/vocabulary-pair'
import { ChapterOpening } from '@/layout/components/research/chapter-opening'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { ChapterSection } from '@/layout/components/research/chapter-section'
import { FindingPair } from '@/layout/components/research/finding-pair'
import type { ChapterPartLink } from '@/layout/utils/research/research-scope'
import { YOUTUBE_RESEARCH_SCOPE } from '@/pages/youtube/utils/youtube-research-scope'

const CUSTOMERS_PARTS: ChapterPartLink[] = [
  { id: 'clientes-situacoes', label: 'Quem é' },
  { id: 'clientes-desejos', label: 'O que quer resolver' },
  { id: 'clientes-barreiras', label: 'O que trava ou faz trocar' },
  { id: 'clientes-elogios', label: 'O que elogia' },
  { id: 'clientes-etapas', label: 'Etapa da escolha' },
  { id: 'clientes-palavras', label: 'Com que palavras' },
  { id: 'clientes-perguntas', label: 'Perguntas sem resposta' },
]

export function CustomersChapter({ research }: { research: YoutubeResearch }) {
  const { customers } = research.chapters

  return (
    <ChapterSection chapterId="customers" scope={YOUTUBE_RESEARCH_SCOPE}>
      <ChapterOpening opening={customers.opening} parts={CUSTOMERS_PARTS} />
      <ChapterPart id="clientes-situacoes" title="Quem é">
        <FindingPair findings={customers.situations} />
      </ChapterPart>
      <ChapterPart id="clientes-desejos" title="O que quer resolver">
        <FindingPair findings={customers.goals} />
      </ChapterPart>
      <ChapterPart id="clientes-barreiras" title="O que trava ou faz trocar">
        <FindingPair findings={customers.barriers} />
      </ChapterPart>
      <ChapterPart id="clientes-elogios" title="O que elogia">
        <FindingPair findings={customers.praises} />
      </ChapterPart>
      <ChapterPart id="clientes-etapas" title="Etapa da escolha">
        <FindingPair findings={customers.stages} />
      </ChapterPart>
      <ChapterPart id="clientes-palavras" title="Com que palavras">
        <VocabularyPair vocabulary={customers.vocabulary} />
      </ChapterPart>
      <ChapterPart id="clientes-perguntas" title="Perguntas sem resposta">
        <FindingPair findings={customers.questions} />
        <CommentExplorer research={research} />
      </ChapterPart>
    </ChapterSection>
  )
}
