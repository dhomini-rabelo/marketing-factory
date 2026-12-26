import { RichTextContent } from '@/pages/reddit/components/blocks/text/rich-text-content'
import type { ResearchPage } from '@/pages/reddit/utils/build-research-page'
import { formatCount } from '@/pages/reddit/utils/format-count'

type ResearchHeaderProps = {
  page: ResearchPage
}

export function ResearchHeader({ page }: ResearchHeaderProps) {
  return (
    <header className="grid gap-1.5">
      <h2 className="font-brand text-2xl font-extrabold">
        <RichTextContent content={page.title} />
      </h2>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-2">
        <span>{formatCount(page.partsCount, 'parte', 'partes')}</span>
        <span>{formatCount(page.analysesCount, 'padrão analisado', 'padrões analisados')}</span>
        <span>{formatCount(page.coverage.total, 'pergunta sem resposta', 'perguntas sem resposta')}</span>
      </p>
    </header>
  )
}
