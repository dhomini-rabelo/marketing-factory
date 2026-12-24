import { useLayoutEffect, useRef } from 'react'
import type { XLimits } from '@/api/models/x-competitor'
import { type XCreator, XDisclosure } from '@/api/models/x-round-document'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XProofButton } from '@/pages/x/components/common/x-proof-button'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XSeal } from '@/pages/x/components/common/x-seal'
import { XCreatorBestVideo } from '@/pages/x/components/creators/x-creator-best-video'
import { XCreatorVideo } from '@/pages/x/components/creators/x-creator-video'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXFocusTarget } from '@/pages/x/hooks/use-x-focus-target'
import { formatXCount } from '@/pages/x/utils/format-x-number'
import { buildXCreatorFocusKey, summarizeXDisclosure } from '@/pages/x/utils/x-creators'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { X_CREATOR_TYPE_LABELS, X_DISCLOSURE_LABELS, X_LANGUAGE_LABELS } from '@/pages/x/utils/x-labels'
import { X_CREATORS_TAB } from '@/pages/x/utils/x-tab'

type XCreatorCardProps = {
  creator: XCreator
  limits: XLimits
}

export function XCreatorCard({ creator, limits }: XCreatorCardProps) {
  const { handle, name, videos } = creator
  const { goTo, focusKey, focusRequest } = useXNavigation()
  const { ref } = useXFocusTarget<HTMLLIElement>(buildXCreatorFocusKey(handle))
  const videosRef = useRef<HTMLDetailsElement>(null)
  const hasTargetVideo = videos.some((video) => buildXPostFocusKey(video.url) === focusKey)
  const disclosure = summarizeXDisclosure(videos)
  const declared = videos.find((video) => video.disclosure === XDisclosure.DECLARED)

  useLayoutEffect(() => {
    if (hasTargetVideo && videosRef.current) {
      videosRef.current.open = true
    }
  }, [hasTargetVideo, focusRequest])

  return (
    <li ref={ref} aria-label={`@${handle}`} className="rounded-2 bg-card shadow-1 [overflow-wrap:anywhere]">
      <div className="grid gap-1.5 px-3.5 py-3">
        <p className="font-bold">
          <XExternalLink href={creator.profileUrl}>@{handle}</XExternalLink>
          {name && <span className="ml-1.5">{name}</span>}
        </p>
        <p className="text-ink-2">
          Seguidores: {formatXCount(creator.followers, creator.followersApproximate)} ·{' '}
          {X_LANGUAGE_LABELS[creator.language]} · {X_CREATOR_TYPE_LABELS[creator.type]}
        </p>
        <div>
          <strong>Conversa com o Cally?</strong>{' '}
          {creator.fitForUs ?? <XReason field="creators.fitForUs" limits={limits} />}
        </div>
        <div>
          <strong>Ângulo</strong> <XSeal kind="hypothesis" />{' '}
          {creator.angle ?? <XReason field="creators.angle" limits={limits} />}
        </div>
        <XCreatorBestVideo handle={handle} videos={videos} limits={limits} />
        <div>
          <strong>Publicidade:</strong> {X_DISCLOSURE_LABELS[disclosure]}
          {videos.some((video) => video.hasAffiliateLink) && ', com link de afiliado'}
          {declared && (
            <XProofButton onClick={() => goTo(X_CREATORS_TAB, buildXPostFocusKey(declared.url))}>
              Prova: {declared.disclosureEvidence ?? 'ver o vídeo'}
            </XProofButton>
          )}
        </div>
      </div>
      <details ref={videosRef} className="border-t border-line px-3.5 py-2.5">
        <summary className="cursor-pointer rounded-1 focus-visible:outline-2 focus-visible:outline-brand">
          Todos os vídeos ({videos.length})
        </summary>
        <div className="mt-2.5 grid gap-2.5">
          <div>
            <strong>Bio:</strong> {creator.bio ?? <XReason field="creators.bio" limits={limits} />}
          </div>
          <p>
            <strong>Por que este tipo:</strong> {creator.typeReason}
          </p>
          <div>
            {videos.map((video) => (
              <XCreatorVideo
                key={video.url}
                video={video}
                language={creator.language}
                limits={limits}
              />
            ))}
          </div>
        </div>
      </details>
    </li>
  )
}
