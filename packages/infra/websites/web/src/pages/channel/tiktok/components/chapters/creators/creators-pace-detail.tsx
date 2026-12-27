import { Fragment } from 'react'
import {
  describeCreatorBrands,
  describeCreatorDisclosures,
  describeLeadSheet,
  describeProfileRead,
  describeReason,
  describeToneAndOpening,
} from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-pace'
import type { CreatorReading } from '@/pages/channel/tiktok/utils/creator-readings'

export function CreatorsPaceDetail({ creator }: { creator: CreatorReading }) {
  const entries = [
    ['Por que falar com ele', describeReason(creator)],
    ['Marcas de que já falou', describeCreatorBrands(creator)],
    ['Publi', describeCreatorDisclosures(creator.videos)],
    ['Vídeo', describeLeadSheet(creator.leadVideo)],
    ['Tom e abertura', describeToneAndOpening(creator.leadVideo)],
    ['Leitura do perfil', describeProfileRead(creator)],
  ]

  return (
    <dl className="grid grid-cols-[160px_1fr] gap-y-1 py-1.5">
      {entries.map(([term, description]) => (
        <Fragment key={term}>
          <dt className="text-ink-3">{term}</dt>
          <dd>{description}</dd>
        </Fragment>
      ))}
    </dl>
  )
}
