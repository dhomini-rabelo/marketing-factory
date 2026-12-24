import type { XLimits } from '@/api/models/x-competitor'
import { type XContentLanguage, type XCreatorVideo, XDisclosure } from '@/api/models/x-round-document'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { XCreatorVideoScenes } from '@/pages/x/components/creators/x-creator-video-scenes'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { formatXCount, X_NOT_SHOWN } from '@/pages/x/utils/format-x-number'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { X_APPROACH_LABELS, X_DISCLOSURE_LABELS } from '@/pages/x/utils/x-labels'

type XCreatorVideoProps = {
  video: XCreatorVideo
  language: XContentLanguage
  limits: XLimits
}

const METRIC_LABELS = {
  views: 'Visualizações',
  likes: 'Curtidas',
  replies: 'Respostas',
  reposts: 'Reposts',
  bookmarks: 'Salvos',
} as const

const SECONDS_PER_MINUTE = 60

function formatDuration(seconds: number | null): string {
  if (seconds === null) {
    return `duração: ${X_NOT_SHOWN}`
  }

  const rest = String(seconds % SECONDS_PER_MINUTE).padStart(2, '0')
  return `${Math.floor(seconds / SECONDS_PER_MINUTE)}:${rest}`
}

function describeAffiliate(hasAffiliateLink: boolean | null): string {
  if (hasAffiliateLink === null) {
    return `Link de afiliado: ${X_NOT_SHOWN}`
  }

  return hasAffiliateLink ? 'Tem link de afiliado' : 'Sem link de afiliado'
}

export function XCreatorVideo({ video, language, limits }: XCreatorVideoProps) {
  const metrics = Object.entries(METRIC_LABELS) as [keyof typeof METRIC_LABELS, string][]

  return (
    <XDetails
      focusKey={buildXPostFocusKey(video.url)}
      summary={
        <span>
          {formatXDate(video.publishedAt)} · {formatDuration(video.durationSeconds)} ·{' '}
          {X_APPROACH_LABELS[video.approach]} · {video.tools.join(', ') || 'sem ferramenta citada'}
        </span>
      }
    >
      <XQuote
        text={video.text}
        language={language}
        translation={video.textPt}
        isTruncated={video.textTruncated}
      />
      <p className="text-ink-2">
        {metrics
          .map(
            ([metric, label]) =>
              `${label}: ${formatXCount(video.metrics[metric], video.metricsApproximate)}`,
          )
          .join(' · ')}
      </p>
      <p>
        {X_DISCLOSURE_LABELS[video.disclosure]}
        {video.disclosure === XDisclosure.DECLARED &&
          video.disclosureEvidence &&
          `: ${video.disclosureEvidence}`}
        {' · '}
        {describeAffiliate(video.hasAffiliateLink)}
      </p>
      <XCreatorVideoScenes video={video} limits={limits} />
      <p>
        <XExternalLink href={video.url}>Abrir no X</XExternalLink>
      </p>
    </XDetails>
  )
}
