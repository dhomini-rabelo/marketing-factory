import { useQuestionAnswers } from '@/pages/instagram/hooks/use-question-answers'

export function useQuestionAnswer(questionId: string) {
  const { data } = useQuestionAnswers().state
  const answer = data?.answers.find((entry) => entry.questionId === questionId) ?? null

  return {
    state: { answer, isUnrecorded: data !== undefined && answer === null },
  }
}
