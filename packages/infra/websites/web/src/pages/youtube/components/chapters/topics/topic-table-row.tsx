import type { YoutubeTopic } from '@/api/models/youtube-research-topics'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { TopicLanguageMedian } from '@/pages/youtube/components/chapters/topics/topic-language-median'
import { countJudged } from '@/pages/youtube/utils/topic-overview'
import { formatRatio } from '@/pages/youtube/utils/topic-video-values'

const MINIMUM_CHANNEL_SAMPLE = 5

type TopicTableRowProps = {
  topic: YoutubeTopic
  onSelect: (topicId: string) => void
}

export function TopicTableRow({ topic, onSelect }: TopicTableRowProps) {
  const judged = countJudged(topic.verdicts)

  return (
    <tr data-topic-row={topic.id} className="border-t border-line align-top">
      <td className="w-[28%] py-2 pr-2">
        <button type="button" className="text-left font-bold text-brand hover:underline" onClick={() => onSelect(topic.id)}>
          {topic.name}
        </button>
        <p className="text-[12px] text-ink-3">{topic.scope}</p>
      </td>
      <td className="py-2 pr-2">{formatNumber(topic.videos)}</td>
      <td className="py-2 pr-2">{formatNumber(topic.channels)}</td>
      {(['pt', 'en'] as const).map((language) => (
        <td key={language} className="py-2 pr-2">
          <TopicLanguageMedian stats={topic.languages.find((stats) => stats.language === language)} />
        </td>
      ))}
      <td className="py-2 pr-2">
        {judged > 0 ? (
          `${topic.verdicts.performed} de ${judged}`
        ) : (
          <NotMeasured reason="Nenhum vídeo deste tema dá para comparar" />
        )}
      </td>
      <td className="py-2 pr-2">
        {topic.medianTimesChannel === null ? (
          <NotMeasured
            reason="A mediana pede 5 vídeos medidos ou mais"
            label={topic.timesChannelSample < MINIMUM_CHANNEL_SAMPLE ? 'menos de 5 medidos' : undefined}
          />
        ) : (
          <>
            {formatRatio(topic.medianTimesChannel)} vezes o normal
            <p className="text-[12px] text-ink-3">{topic.timesChannelSample} medidos</p>
          </>
        )}
      </td>
    </tr>
  )
}
