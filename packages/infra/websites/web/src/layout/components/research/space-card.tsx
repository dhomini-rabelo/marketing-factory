import type { ResearchSpace } from '@/api/models/research'
import { SpaceClaim } from '@/layout/components/research/space-claim'
import { SpaceField } from '@/layout/components/research/space-field'
import { useResearchScope } from '@/layout/contexts/research-scope-context'
import { CERTAINTY_LABELS, SPACE_MISSING_LABELS } from '@/layout/utils/research/research-labels'
import { formatMarket } from '@/layout/utils/research/research-scope'

export function SpaceCard({ space }: { space: ResearchSpace }) {
  const { markets } = useResearchScope()

  return (
    <article aria-label={space.title} className="grid min-w-0 content-start gap-2 break-words rounded-3 bg-card p-3.5 shadow-1">
      <p className="flex flex-wrap gap-1.5">
        {[SPACE_MISSING_LABELS[space.missing], formatMarket(markets, space.market)].map((tag) => (
          <span key={tag} className="rounded-full bg-code-bg px-2 py-0.5 text-[10.5px] font-bold">
            {tag}
          </span>
        ))}
      </p>
      <h4 className="text-[14px] font-bold leading-snug">{space.title}</h4>
      <dl className="grid grid-cols-[minmax(0,1fr)] gap-2 text-[12.5px] leading-snug">
        <SpaceField label="Dor">{space.pain}</SpaceField>
        <SpaceField label="Prova">
          <SpaceClaim claim={space.proof} />
        </SpaceField>
        <SpaceField label="Contraprova">
          <SpaceClaim claim={space.counterproof} />
        </SpaceField>
        <SpaceField label="Certeza">
          <b>{CERTAINTY_LABELS[space.certainty]}</b> · {space.certaintyReason}
        </SpaceField>
        <SpaceField label="Onde foi procurado">{space.searchedIn}</SpaceField>
        <SpaceField label="O que confirmaria">{space.wouldConfirm}</SpaceField>
      </dl>
    </article>
  )
}
