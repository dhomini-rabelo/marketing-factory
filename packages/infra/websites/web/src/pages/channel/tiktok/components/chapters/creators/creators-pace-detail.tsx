import { Fragment } from 'react'
import {
  describeCreatorBrands,
  describeCreatorDisclosures,
  describeLeadSheet,
  describeProfileRead,
  describeReason,
  describeToneAndOpening,
} from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-pace'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import type { CreatorReading } from '@/pages/channel/tiktok/utils/creator-readings'

export function CreatorsPaceDetail({ creator }: { creator: CreatorReading }) {
  const isInventedReason = creator.isExampleNote && Boolean(creator.note?.reason)
  const reason = (
    <>
      {isInventedReason && (
        <>
          <SourceMark kind="example" />{' '}
        </>
      )}
      {describeReason(creator)}
    </>
  )
  const entries = [
    ['Por que falar com ele', reason],
    ['Marcas de que já falou', describeCreatorBrands(creator)],
    ['Publi', describeCreatorDisclosures(creator.videos)],
    ['Vídeo', describeLeadSheet(creator.leadVideo, creator.hasSearches)],
    ['Tom e abertura', describeToneAndOpening(creator.leadVideo)],
    ['Leitura do perfil', describeProfileRead(creator)],
  ]

  return (
    <dl className="grid grid-cols-[160px_1fr] gap-y-1 py-1.5">
      {entries.map(([term, description]) => (
        <Fragment key={String(term)}>
          <dt className="text-ink-3">{term}</dt>
          <dd>{description}</dd>
        </Fragment>
      ))}
    </dl>
  )
}
