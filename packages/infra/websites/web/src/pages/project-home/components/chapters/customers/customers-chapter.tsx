import type { MarketChapterId, MarketCustomersChapter } from '@/api/models/market-research'
import { ChapterOpening } from '@/layout/components/research/chapter-opening'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { ChapterSection } from '@/layout/components/research/chapter-section'
import { FindingPair } from '@/layout/components/research/finding-pair'
import type { ChapterPartLink, ResearchScope } from '@/layout/utils/research/research-scope'
import { VocabularyPair } from '@/pages/project-home/components/chapters/customers/vocabulary-pair'

const CUSTOMERS_PARTS: ChapterPartLink[] = [
  { id: 'clientes-situacoes', label: 'Quem é' },
  { id: 'clientes-desejos', label: 'O que quer resolver' },
  { id: 'clientes-barreiras', label: 'O que trava ou faz trocar' },
  { id: 'clientes-elogios', label: 'O que elogia' },
  { id: 'clientes-etapas', label: 'Etapa da escolha' },
  { id: 'clientes-palavras', label: 'Com que palavras' },
  { id: 'clientes-perguntas', label: 'Perguntas sem resposta' },
]

type CustomersChapterProps = {
  chapter: MarketCustomersChapter
  scope: ResearchScope<MarketChapterId>
}

export function CustomersChapter({ chapter, scope }: CustomersChapterProps) {
  return (
    <ChapterSection chapterId="customers" scope={scope}>
      <ChapterOpening opening={chapter.opening} parts={CUSTOMERS_PARTS} />
      <ChapterPart id="clientes-situacoes" title="Quem é">
        <FindingPair findings={chapter.situations} />
      </ChapterPart>
      <ChapterPart id="clientes-desejos" title="O que quer resolver">
        <FindingPair findings={chapter.goals} />
      </ChapterPart>
      <ChapterPart id="clientes-barreiras" title="O que trava ou faz trocar">
        <FindingPair findings={chapter.barriers} />
      </ChapterPart>
      <ChapterPart id="clientes-elogios" title="O que elogia">
        <FindingPair findings={chapter.praises} />
      </ChapterPart>
      <ChapterPart id="clientes-etapas" title="Etapa da escolha">
        <FindingPair findings={chapter.stages} />
      </ChapterPart>
      <ChapterPart id="clientes-palavras" title="Com que palavras">
        <VocabularyPair vocabulary={chapter.vocabulary} />
      </ChapterPart>
      <ChapterPart id="clientes-perguntas" title="Perguntas sem resposta">
        <FindingPair findings={chapter.questions} />
      </ChapterPart>
    </ChapterSection>
  )
}
