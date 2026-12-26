import type { YoutubeTopic, YoutubeTopicVideo } from '@/api/models/youtube-research-topics'
import { formatCount } from '@/pages/seo/utils/format-count'
import { TopicReading } from '@/pages/youtube/components/chapters/topics/topic-reading'
import { TopicVideoExplorer } from '@/pages/youtube/components/chapters/topics/topic-video-explorer'

type TopicCardProps = {
  topic: YoutubeTopic
  videos: YoutubeTopicVideo[]
  topicNames: Map<string, string>
  isOpen: boolean
  onToggle: (isOpen: boolean) => void
}

export function TopicCard({ topic, videos, topicNames, isOpen, onToggle }: TopicCardProps) {
  const { verdicts } = topic

  return (
    <details
      id={`tema-${topic.id}`}
      open={isOpen}
      onToggle={(event) => onToggle(event.currentTarget.open)}
      className="scroll-mt-16 rounded-3 bg-card p-3 shadow-1 max-xl:scroll-mt-24"
    >
      <summary className="cursor-pointer">
        <b className="text-[14px]">{topic.name}</b>{' '}
        <small className="text-[12px] text-ink-3">
          {formatCount(topic.videos, 'vídeo', 'vídeos')} · {formatCount(topic.channels, 'canal', 'canais')}
        </small>
        <span className="block text-[12.5px] text-ink-2">{topic.scope}</span>
      </summary>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5 pt-2.5">
        <TopicReading topic={topic} videos={videos} />
        <p className="text-[12.5px] text-ink-2">
          Renderam {verdicts.performed} · No meio {verdicts.middle} · Não renderam {verdicts.underperformed} · Cedo para dizer{' '}
          {verdicts.too_early} · Sem como comparar {verdicts.no_date + verdicts.no_baseline}
        </p>
        <TopicVideoExplorer topicName={topic.name} videos={videos} topicNames={topicNames} />
      </div>
    </details>
  )
}
