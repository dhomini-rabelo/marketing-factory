import { CARD_CLASS } from '@/pages/reddit/components/blocks/card-class-names'
import { cn } from '@/layout/utils/styles'

type AdvancedResearchErrorProps = {
  onRetry: () => void
}

export function AdvancedResearchError({ onRetry }: AdvancedResearchErrorProps) {
  return (
    <div role="alert" className={cn(CARD_CLASS, 'flex flex-wrap items-center gap-3 text-sm')}>
      <p>Não foi possível carregar a pesquisa avançada.</p>
      <button type="button" onClick={onRetry} className="font-semibold text-brand hover:underline">
        Tentar de novo
      </button>
    </div>
  )
}
