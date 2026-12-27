import { QuestionPagesEmpty } from '@/pages/instagram/components/questions/question-pages-empty'
import { QuestionPagesError } from '@/pages/instagram/components/questions/question-pages-error'
import { QuestionPagesLoading } from '@/pages/instagram/components/questions/question-pages-loading'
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

  if (withoutFactsCount > 0) return <QuestionPagesWithoutFacts count={withoutFactsCount} />
  if (hasPageLinkedToQuestion(state.data.pages)) return null

  return <QuestionPagesEmpty hasPages={state.data.pages.length > 0} />
}
