import { QuestionMaterial } from '@/pages/instagram/components/questions/question-material'
import { UnansweredMarks } from '@/pages/instagram/components/questions/unanswered-marks'
import type { ResearchQuestion } from '@/pages/instagram/utils/research-questions'

type SupportQuestionProps = {
  question: ResearchQuestion
}

export function SupportQuestion({ question }: SupportQuestionProps) {
  return (
    <li className="flex flex-wrap items-center gap-2 rounded-3 bg-card px-3.5 py-2.5 shadow-1">
      <span className="font-brand text-[14px] font-extrabold text-brand">{question.id}</span>
      <span className="min-w-0 flex-1 text-[13.5px] font-semibold">{question.question}</span>
      <UnansweredMarks />
      <QuestionMaterial questionId={question.id} />
    </li>
  )
}
