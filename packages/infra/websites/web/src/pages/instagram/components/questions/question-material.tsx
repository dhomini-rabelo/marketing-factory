import type { ComponentType } from 'react'
import { CreatorLists } from '@/pages/instagram/components/creators/creator-lists'
import { CreatorSummary } from '@/pages/instagram/components/creators/creator-summary'
import { QuestionPages } from '@/pages/instagram/components/questions/question-pages'

const CREATOR_MATERIAL: Partial<Record<string, ComponentType>> = {
  '6.1': CreatorSummary,
  '6.4': CreatorLists,
}

type QuestionMaterialProps = {
  questionId: string
}

export function QuestionMaterial({ questionId }: QuestionMaterialProps) {
  const CreatorMaterial = CREATOR_MATERIAL[questionId]

  return (
    <>
      {CreatorMaterial && <CreatorMaterial />}
      <QuestionPages questionId={questionId} />
    </>
  )
}
