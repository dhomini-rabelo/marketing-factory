import type { TiktokCreator } from '@/api/models/tiktok-round-data'
import { EvidenceView } from '@/pages/channel/tiktok/components/shared/evidence-view'
import { ValueText } from '@/pages/channel/tiktok/components/shared/value-text'

export function CreatorsVideoDetail({ creator }: { creator: TiktokCreator }) {
  const { reason, followers, views, sponsored, video, evidence } = creator

  return (
    <>
      <p className="py-1.5 text-[13px] leading-relaxed">
        <b>Por que falar:</b> <span>{reason}</span>
      </p>
      <dl className="grid grid-cols-[120px_1fr] gap-y-1 pb-1.5">
        <dt className="text-ink-3">Seguidores</dt>
        <dd>
          <ValueText value={followers} />
        </dd>
        <dt className="text-ink-3">Views do perfil</dt>
        <dd>
          <ValueText value={views} />
        </dd>
        <dt className="text-ink-3">Já fez publi</dt>
        <dd>
          <ValueText value={sponsored} />
        </dd>
        <dt className="text-ink-3">Vídeo: do que fala</dt>
        <dd>{video.sheet.about}</dd>
      </dl>
      <EvidenceView evidence={evidence} />
    </>
  )
}
