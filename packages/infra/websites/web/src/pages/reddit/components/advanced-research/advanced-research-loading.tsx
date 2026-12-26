import { CARD_CLASS } from '@/pages/reddit/components/blocks/card-class-names'

export function AdvancedResearchLoading() {
  return (
    <p role="status" className={CARD_CLASS}>
      Carregando a pesquisa avançada...
    </p>
  )
}
