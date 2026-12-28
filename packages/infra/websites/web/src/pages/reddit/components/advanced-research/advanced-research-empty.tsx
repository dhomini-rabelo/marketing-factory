import { Link } from 'react-router'
import { Channel } from '@/api/models/channel-analysis'
import { CARD_CLASS } from '@/pages/reddit/components/blocks/card-class-names'
import { buildResearchPageTabPath } from '@/layout/utils/research/research-page-tabs'
import { cn } from '@/layout/utils/styles'

type AdvancedResearchEmptyProps = {
  projectId: string
}

export function AdvancedResearchEmpty({ projectId }: AdvancedResearchEmptyProps) {
  return (
    <div className={cn(CARD_CLASS, 'grid gap-2 text-sm')}>
      <p>A pesquisa avançada do Reddit ainda não foi gravada neste projeto.</p>
      <Link
        to={buildResearchPageTabPath({ projectId, channel: Channel.REDDIT, slug: 'pesquisa-inicial' })}
        className="font-semibold text-brand hover:underline"
      >
        Ver a pesquisa inicial
      </Link>
    </div>
  )
}
