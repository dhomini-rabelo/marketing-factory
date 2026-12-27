import { QuestionPage } from '@/pages/instagram/components/questions/question-page'
import { useCollectionExternalPages } from '@/pages/instagram/hooks/use-collection-external-pages'
import { selectQuestionPages } from '@/pages/instagram/utils/external-pages'

type QuestionPagesProps = {
  questionId: string
}

export function QuestionPages({ questionId }: QuestionPagesProps) {
  const { state } = useCollectionExternalPages()
  const pages = selectQuestionPages(state.data?.pages ?? [], questionId)

  if (pages.length === 0) return null

  return (
    <details className="w-full min-w-0">
      <summary className="cursor-pointer text-[11.5px] font-semibold text-brand">
        Páginas lidas para esta pergunta ({pages.length})
      </summary>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-2 pt-2">
        {pages.map((page) => (
          <QuestionPage key={page.url} page={page} />
        ))}
      </ul>
    </details>
  )
}
