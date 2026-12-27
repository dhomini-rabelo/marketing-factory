import { useQuestionAnswers } from '@/pages/instagram/hooks/use-question-answers'

export function QuestionAnswersNotice() {
  const { state, actions } = useQuestionAnswers()

  if (state.isError && !state.data) {
    return (
      <div role="alert">
        <p className="font-semibold text-attention">
          Não foi possível carregar as respostas da pesquisa.
        </p>
        <button
          type="button"
          className="mt-3 rounded-2 bg-card px-3.5 py-2 text-sm font-semibold shadow-1"
          onClick={() => actions.refetch()}
        >
          Tentar de novo as respostas
        </button>
      </div>
    )
  }
  if (!state.data) {
    return (
      <p role="status" className="text-[12.5px] text-ink-2">
        Carregando as respostas da pesquisa...
      </p>
    )
  }

  return null
}
