import type { OpportunitiesChapter } from '@/api/models/youtube-research-chapters'
import { SpaceClaim } from '@/pages/youtube/components/chapters/opportunities/space-claim'
import { SpaceField } from '@/pages/youtube/components/chapters/opportunities/space-field'
import { CERTAINTY_LABELS } from '@/layout/utils/research/research-labels'
import { MARKET_LABELS, SPACE_MISSING_LABELS } from '@/pages/youtube/utils/study-labels'

export function SpaceCard({ space }: { space: OpportunitiesChapter['spaces'][number] }) {
  return (
    <article aria-label={space.title} className="grid min-w-0 content-start gap-2 break-words rounded-3 bg-card p-3.5 shadow-1">
      <p className="flex flex-wrap gap-1.5">
        {[SPACE_MISSING_LABELS[space.missing], MARKET_LABELS[space.market]].map((tag) => (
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
