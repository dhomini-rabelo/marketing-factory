import { QuestionAnswer } from '@/pages/instagram/components/questions/question-answer'
import { QuestionMaterial } from '@/pages/instagram/components/questions/question-material'
import { QuestionStateMark } from '@/pages/instagram/components/questions/question-state-mark'
import { UnansweredMarks } from '@/pages/instagram/components/questions/unanswered-marks'
import { useQuestionAnswer } from '@/pages/instagram/hooks/use-question-answer'
import { CERTAINTY_LABELS } from '@/pages/instagram/utils/answer-labels'
import type { ResearchQuestion } from '@/pages/instagram/utils/research-questions'

type SupportQuestionProps = {
  question: ResearchQuestion
}

export function SupportQuestion({ question }: SupportQuestionProps) {
  const { answer, isUnrecorded } = useQuestionAnswer(question.id).state

  return (
    <li
      id={`pergunta-${question.id}`}
      tabIndex={-1}
      className="flex scroll-mt-16 max-xl:scroll-mt-24 flex-wrap items-center gap-2 rounded-3 bg-card px-3.5 py-2.5 shadow-1"
    >
      <span className="font-brand text-[14px] font-extrabold text-brand">{question.id}</span>
      <span className="min-w-0 flex-1 text-[13.5px] font-semibold">{question.question}</span>
      {isUnrecorded && <UnansweredMarks />}
      {answer && <QuestionStateMark state={answer.state} />}
      {answer?.certainty && (
        <span className="text-[11.5px] font-bold text-ink-3">
          {CERTAINTY_LABELS[answer.certainty.level]}
        </span>
      )}
      {answer && (
        <details className="w-full min-w-0">
          <summary className="cursor-pointer text-[11.5px] font-semibold text-brand">
            Ver a resposta
          </summary>
          <QuestionAnswer answer={answer} />
        </details>
      )}
      <QuestionMaterial questionId={question.id} />
    </li>
  )
}
