import { QuestionMaterial } from '@/pages/instagram/components/questions/question-material'
import { UnansweredMarks } from '@/pages/instagram/components/questions/unanswered-marks'
import type { ResearchQuestion } from '@/pages/instagram/utils/research-questions'

type CentralQuestionProps = {
  question: ResearchQuestion
}

export function CentralQuestion({ question }: CentralQuestionProps) {
  return (
    <li className="flex flex-wrap items-center gap-2 rounded-3 bg-card p-4 shadow-1">
      <h3 className="text-[15px] font-bold">
        <span className="mr-1.5 font-brand font-extrabold text-brand">{question.id}</span>
        {question.question}
      </h3>
      <UnansweredMarks />
      <QuestionMaterial questionId={question.id} />
    </li>
  )
}
