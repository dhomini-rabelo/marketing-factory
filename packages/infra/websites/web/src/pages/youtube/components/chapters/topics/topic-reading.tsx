import type { YoutubeTopic, YoutubeTopicVideo } from '@/api/models/youtube-research-topics'
import { ExternalLink } from '@/layout/components/common/external-link'
import { CERTAINTY_LABELS } from '@/layout/utils/research/research-labels'
import { formatCount } from '@/pages/seo/utils/format-count'
import { countJudged } from '@/pages/youtube/utils/topic-overview'
import { buildVideoUrl } from '@/pages/youtube/utils/format-youtube-values'

type TopicReadingProps = {
  topic: YoutubeTopic
  videos: YoutubeTopicVideo[]
}

export function TopicReading({ topic, videos }: TopicReadingProps) {
  const { reading } = topic
  if (!reading) return <p className="text-[13px] text-ink-3">Tema sem leitura escrita.</p>

  const titles = new Map(videos.map((video) => [video.id, video.title]))

  return (
    <div role="group" aria-label={`Leitura: ${topic.name}`} className="grid gap-1 border-l-4 border-brand pl-3">
      <p className="text-[13.5px] font-semibold leading-snug">{reading.text}</p>
      <p className="text-[12px] text-ink-2">
        <b className="text-ink">Certeza {CERTAINTY_LABELS[reading.certainty]}.</b> Apoiada em {reading.videoIds.length} de{' '}
        {formatCount(topic.videos, 'vídeo', 'vídeos')} do tema; {countJudged(topic.verdicts)} dá para comparar.
      </p>
      <ul className="grid gap-0.5 text-[12.5px]">
        {reading.videoIds.map((videoId) => (
          <li key={videoId}>
            <ExternalLink href={buildVideoUrl(videoId)}>{titles.get(videoId) ?? videoId}</ExternalLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
