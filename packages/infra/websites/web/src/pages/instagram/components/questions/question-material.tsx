import type { ComponentType } from 'react'
import { CreatorLists } from '@/pages/instagram/components/creators/creator-lists'
import { CreatorSummary } from '@/pages/instagram/components/creators/creator-summary'
import { BestComparison } from '@/pages/instagram/components/questions/comparisons/best-comparison'
import { ProductComparison } from '@/pages/instagram/components/questions/comparisons/product-comparison'
import { QuestionBrandLinks } from '@/pages/instagram/components/questions/question-brand-links'
import { QuestionPages } from '@/pages/instagram/components/questions/question-pages'

const EXTRA_MATERIAL: Partial<Record<string, ComponentType>> = {
  '3.1': QuestionBrandLinks,
  '5.2': ProductComparison,
  '5.3': BestComparison,
  '6.1': CreatorSummary,
  '6.4': CreatorLists,
}

type QuestionMaterialProps = {
  questionId: string
}

export function QuestionMaterial({ questionId }: QuestionMaterialProps) {
  const ExtraMaterial = EXTRA_MATERIAL[questionId]

  return (
    <>
      {ExtraMaterial && <ExtraMaterial />}
      <QuestionPages questionId={questionId} />
    </>
  )
}
