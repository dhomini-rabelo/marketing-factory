import { QuestionPages } from '@/pages/instagram/components/questions/question-pages'

type QuestionMaterialProps = {
  questionId: string
}

export function QuestionMaterial({ questionId }: QuestionMaterialProps) {
  return <QuestionPages questionId={questionId} />
}
