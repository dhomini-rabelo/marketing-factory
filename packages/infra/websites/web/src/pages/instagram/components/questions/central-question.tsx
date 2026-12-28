import { QuestionAnswer } from '@/pages/instagram/components/questions/question-answer'
import { QuestionMaterial } from '@/pages/instagram/components/questions/question-material'
import { QuestionStateMark } from '@/pages/instagram/components/questions/question-state-mark'
import { UnansweredMarks } from '@/pages/instagram/components/questions/unanswered-marks'
import { useQuestionAnswer } from '@/pages/instagram/hooks/use-question-answer'
import type { ResearchQuestion } from '@/pages/instagram/utils/research-questions'

type CentralQuestionProps = {
  question: ResearchQuestion
}

export function CentralQuestion({ question }: CentralQuestionProps) {
  const { answer, isUnrecorded } = useQuestionAnswer(question.id).state

  return (
    <li
      id={`pergunta-${question.id}`}
      tabIndex={-1}
      className="flex scroll-mt-16 max-xl:scroll-mt-24 flex-wrap items-center gap-2 rounded-3 bg-card p-4 shadow-1"
    >
      <h3 className="text-[15px] font-bold">
        <span className="mr-1.5 font-brand font-extrabold text-brand">{question.id}</span>
        {question.question}
      </h3>
      {isUnrecorded && <UnansweredMarks />}
      {answer && <QuestionStateMark state={answer.state} />}
      {answer && <QuestionAnswer answer={answer} />}
      <QuestionMaterial questionId={question.id} />
    </li>
  )
}
