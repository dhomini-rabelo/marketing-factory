import { QuestionPagesEmpty } from '@/pages/instagram/components/questions/question-pages-empty'
import { QuestionPagesError } from '@/pages/instagram/components/questions/question-pages-error'
import { QuestionPagesLoading } from '@/pages/instagram/components/questions/question-pages-loading'
import { QuestionPagesUnopened } from '@/pages/instagram/components/questions/question-pages-unopened'
import { QuestionPagesWithoutFacts } from '@/pages/instagram/components/questions/question-pages-without-facts'
import { useCollectionExternalPages } from '@/pages/instagram/hooks/use-collection-external-pages'
import {
  countOpenedPagesWithoutFacts,
  hasPageLinkedToQuestion,
} from '@/pages/instagram/utils/external-pages'

export function QuestionPagesNotice() {
  const { state, actions } = useCollectionExternalPages()

  if (state.isError && !state.data) return <QuestionPagesError onRetry={() => actions.refetch()} />
  if (!state.data) return <QuestionPagesLoading />

  const withoutFactsCount = countOpenedPagesWithoutFacts(state.data.pages)

  const isEveryPageSilent = withoutFactsCount === 0 && !hasPageLinkedToQuestion(state.data.pages)

  return (
    <>
      {withoutFactsCount > 0 && <QuestionPagesWithoutFacts count={withoutFactsCount} />}
      {isEveryPageSilent && <QuestionPagesEmpty hasPages={state.data.pages.length > 0} />}
      <QuestionPagesUnopened />
    </>
  )
}
