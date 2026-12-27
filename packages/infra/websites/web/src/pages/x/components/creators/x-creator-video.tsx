import type { XLimits } from '@/api/models/x-competitor'
import { type XContentLanguage, type XCreatorVideo, XDisclosure } from '@/api/models/x-round-document'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { XCreatorVideoScenes } from '@/pages/x/components/creators/x-creator-video-scenes'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { X_NOT_SHOWN } from '@/pages/x/utils/format-x-number'
import { describeXVideoMetrics, formatXDuration } from '@/pages/x/utils/x-creator-video'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { X_APPROACH_LABELS, X_DISCLOSURE_LABELS } from '@/pages/x/utils/x-labels'

type XCreatorVideoProps = {
  video: XCreatorVideo
  language: XContentLanguage
  limits: XLimits
}

function describeAffiliate(hasAffiliateLink: boolean | null): string {
  if (hasAffiliateLink === null) {
    return `Link de afiliado: ${X_NOT_SHOWN}`
  }

  return hasAffiliateLink ? 'Tem link de afiliado' : 'Sem link de afiliado'
}

export function XCreatorVideo({ video, language, limits }: XCreatorVideoProps) {
  return (
    <XDetails
      focusKey={buildXPostFocusKey(video.url)}
      summary={
        <span>
          {formatXDate(video.publishedAt)} · {formatXDuration(video.durationSeconds)} ·{' '}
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
      <p className="text-ink-2">{describeXVideoMetrics(video)}</p>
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
