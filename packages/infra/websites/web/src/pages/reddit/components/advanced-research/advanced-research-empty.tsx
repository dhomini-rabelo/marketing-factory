import { Link } from 'react-router'
import { CARD_CLASS } from '@/pages/reddit/components/blocks/card-class-names'
import { buildRedditPageTabPath } from '@/pages/reddit/utils/reddit-page-tabs'
import { cn } from '@/layout/utils/styles'

type AdvancedResearchEmptyProps = {
  projectId: string
}

export function AdvancedResearchEmpty({ projectId }: AdvancedResearchEmptyProps) {
  return (
    <div className={cn(CARD_CLASS, 'grid gap-2 text-sm')}>
      <p>A pesquisa avançada do Reddit ainda não foi gravada neste projeto.</p>
      <Link to={buildRedditPageTabPath(projectId, '')} className="font-semibold text-brand hover:underline">
        Ver a pesquisa inicial
      </Link>
    </div>
  )
}
