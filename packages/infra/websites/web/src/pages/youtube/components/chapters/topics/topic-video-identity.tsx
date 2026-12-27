import type { YoutubeTopicVideo } from '@/api/models/youtube-research-topics'
import { ExternalLink } from '@/layout/components/common/external-link'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { buildVideoUrl, formatDuration } from '@/pages/youtube/utils/format-youtube-values'
import { explainMissingDetail } from '@/pages/youtube/utils/topic-video-values'
import { LANGUAGE_LABELS, VIDEO_TYPE_LABELS } from '@/pages/youtube/utils/youtube-labels'

type TopicVideoIdentityProps = {
  video: YoutubeTopicVideo
  topicNames: Map<string, string>
}

export function TopicVideoIdentity({ video, topicNames }: TopicVideoIdentityProps) {
  const missingDetail = <NotMeasured reason={explainMissingDetail(video)} />
  const secondaryNames = video.secondaryTopicIds.map((topicId) => topicNames.get(topicId) ?? topicId)

  return (
    <div className="grid gap-0.5 break-words">
      <p className="text-[13px] font-bold">
        <ExternalLink href={buildVideoUrl(video.id)}>{video.title}</ExternalLink>
      </p>
      <p className="text-[12px] text-ink-2">
        {video.channelName} ·{' '}
        {video.subscribers === null ? (
          <>
            inscritos: <NotMeasured reason="Inscritos do canal não coletados" />
          </>
        ) : (
          `${formatNumber(video.subscribers)} inscritos`
        )}
      </p>
      <p className="text-[12px] text-ink-2">
        {video.type === null ? <>formato: {missingDetail}</> : VIDEO_TYPE_LABELS[video.type]} ·{' '}
        {video.durationSeconds === null ? <>duração: {missingDetail}</> : formatDuration(video.durationSeconds)} ·{' '}
        {LANGUAGE_LABELS[video.language]}
      </p>
      <p className="text-[12px]">Abre com: {video.hook ?? missingDetail}</p>
      <p className="text-[12px]">
        Do que trata{video.aboutSource === 'description' && ' (trecho da descrição)'}: {video.about ?? missingDetail}
      </p>
      {secondaryNames.length > 0 && <p className="text-[12px] text-ink-3">Também em: {secondaryNames.join(', ')}</p>}
    </div>
  )
}
