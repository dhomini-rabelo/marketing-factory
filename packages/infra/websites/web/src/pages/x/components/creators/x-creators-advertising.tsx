import { type XCreatorsDocument, XDisclosure } from '@/api/models/x-round-document'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { XCreatorsBlock } from '@/pages/x/components/creators/x-creators-block'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { toXCreatorsStage } from '@/pages/x/utils/x-creators'

type XCreatorsAdvertisingProps = {
  creators: XCreatorsDocument
}

const TITLE = 'Publicidade'

const DISCLOSURE_COUNT_LABELS: Record<XDisclosure, string> = {
  [XDisclosure.DECLARED]: 'Declarada',
  [XDisclosure.NOT_DECLARED]: 'Não vi aviso',
  [XDisclosure.UNCLEAR]: 'Não dá para saber',
}

const AFFILIATE_COUNTS: { hasAffiliateLink: boolean | null; label: string }[] = [
  { hasAffiliateLink: true, label: 'Com link de afiliado' },
  { hasAffiliateLink: false, label: 'Sem link de afiliado' },
  { hasAffiliateLink: null, label: 'Link: não dá para saber' },
]

export function XCreatorsAdvertising({ creators }: XCreatorsAdvertisingProps) {
  const videos = creators.creators.flatMap((creator) =>
    creator.videos.map((video) => ({ handle: creator.handle, video })),
  )
  const proofs = videos.filter(({ video }) => video.disclosureEvidence)
  const groups = [
    {
      name: 'Aviso de publicidade',
      counts: Object.values(XDisclosure).map((disclosure) => ({
        label: DISCLOSURE_COUNT_LABELS[disclosure],
        count: videos.filter(({ video }) => video.disclosure === disclosure).length,
      })),
    },
    {
      name: 'Link de afiliado',
      counts: AFFILIATE_COUNTS.map(({ hasAffiliateLink, label }) => ({
        label,
        count: videos.filter(({ video }) => video.hasAffiliateLink === hasAffiliateLink).length,
      })),
    },
  ]

  return (
    <XCreatorsBlock title={TITLE} subtitle="Número de vídeos">
      <XPartState
        what="vídeo para contar publicidade"
        stage={toXCreatorsStage(creators)}
        hasData={videos.length > 0}
      >
        {groups.map((group) => (
          <dl key={group.name} aria-label={group.name} className="grid grid-cols-3 gap-2">
            {group.counts.map(({ label, count }) => (
              <div key={label} className="rounded-2 bg-card px-3 py-2 shadow-1">
                <dt className="text-xs text-ink-3">{label}</dt>
                <dd className="text-lg font-bold">{count}</dd>
              </div>
            ))}
          </dl>
        ))}
        {proofs.length > 0 && (
          <ul
            aria-label="Provas de publicidade"
            className="grid gap-1.5 text-[13px] [overflow-wrap:anywhere]"
          >
            {proofs.map(({ handle, video }) => (
              <li key={video.url}>
                <strong>@{handle}</strong> · {formatXDate(video.publishedAt)} ·{' '}
                {DISCLOSURE_COUNT_LABELS[video.disclosure]}: {video.disclosureEvidence}{' '}
                <XExternalLink href={video.url}>Abrir no X</XExternalLink>
              </li>
            ))}
          </ul>
        )}
      </XPartState>
    </XCreatorsBlock>
  )
}
