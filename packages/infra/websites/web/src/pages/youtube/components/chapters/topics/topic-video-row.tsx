import type { YoutubeTopicVerdict, YoutubeTopicVideo } from '@/api/models/youtube-research-topics'
import { formatDecimal, formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { TopicVideoIdentity } from '@/pages/youtube/components/chapters/topics/topic-video-identity'
import { TopicVideoValue } from '@/pages/youtube/components/chapters/topics/topic-video-value'
import { TOPIC_VERDICT_LABELS } from '@/pages/youtube/utils/topic-labels'
import {
  explainMissingChannelMedian,
  explainMissingEngagement,
  explainMissingSubscriberRatio,
  explainMissingViewsPerDay,
  formatRatio,
  formatTopicDate,
} from '@/pages/youtube/utils/topic-video-values'

const VERDICT_REASONS: Record<YoutubeTopicVerdict, string> = {
  performed: 'Mais de 3 vezes o normal do canal ou mais de 0,5 visualização por inscrito',
  middle: 'Entre render e não render',
  underperformed: 'Até 1 vez o normal do canal e menos de 0,2 visualização por inscrito',
  too_early: 'Menos de 60 dias no ar',
  no_date: 'Falta a data de publicação',
  no_baseline: 'Sem o normal do canal e sem inscritos',
}

type TopicVideoRowProps = {
  video: YoutubeTopicVideo
  topicNames: Map<string, string>
}

export function TopicVideoRow({ video, topicNames }: TopicVideoRowProps) {
  return (
    <tr data-video={video.id} className="border-t border-line align-top">
      <td className="w-[38%] py-2 pr-2">
        <TopicVideoIdentity video={video} topicNames={topicNames} />
      </td>
      <td className="py-2 pr-2">
        {video.views === null ? <NotMeasured reason="Visualizações não coletadas" /> : formatNumber(video.views)}
        <TopicVideoValue
          name="por dia"
          value={video.viewsPerDay}
          format={(value) => `${formatRatio(value)} por dia`}
          reason={explainMissingViewsPerDay(video)}
        />
      </td>
      <td className="py-2 pr-2">
        <TopicVideoValue
          name="vezes o normal"
          value={video.timesChannelMedian}
          format={(value) => `${formatRatio(value)} vezes o normal`}
          reason={explainMissingChannelMedian(video)}
        />
        <TopicVideoValue
          name="por inscrito"
          value={video.viewsPerSubscriber}
          format={(value) => `${formatRatio(value)} por inscrito`}
          reason={explainMissingSubscriberRatio(video)}
        />
      </td>
      <td className="py-2 pr-2">
        <TopicVideoValue
          name="curtidas"
          value={video.likesPerThousandViews}
          format={(value) => `${formatDecimal(value)} curtidas`}
          reason={explainMissingEngagement(video)}
        />
        <TopicVideoValue
          name="comentários"
          value={video.commentsPerThousandViews}
          format={(value) => `${formatDecimal(value)} comentários`}
          reason={explainMissingEngagement(video)}
        />
      </td>
      <td className="py-2 pr-2">
        {video.publishedAt === null ? (
          <NotMeasured reason="Data não coletada" />
        ) : (
          formatTopicDate(video.publishedAt, video.isDateApproximate)
        )}
      </td>
      <td className="py-2 pr-2">
        <span title={VERDICT_REASONS[video.verdict]} className="font-semibold">
          {TOPIC_VERDICT_LABELS[video.verdict]}
        </span>
      </td>
    </tr>
  )
}
