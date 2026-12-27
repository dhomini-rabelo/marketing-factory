import type { YoutubeTopics } from '@/api/models/youtube-research-topics'
import { ExternalLink } from '@/layout/components/common/external-link'
import { scrollToSection } from '@/layout/utils/scroll-to-section'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { CHAPTERS } from '@/pages/youtube/utils/chapters'
import { buildVideoUrl } from '@/pages/youtube/utils/format-youtube-values'
import { MINIMUM_JUDGED_VIDEOS, selectTopicHighlights } from '@/pages/youtube/utils/topic-highlights'
import { explainMissingChannelMedian, formatRatio } from '@/pages/youtube/utils/topic-video-values'

export function TopicHighlights({ data }: { data: YoutubeTopics }) {
  const highlights = selectTopicHighlights(data)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-3 bg-card p-3 shadow-1">
      {highlights.length === 0 ? (
        <p className="text-[13px] text-ink-2">
          Nenhum tema tem {MINIMUM_JUDGED_VIDEOS} vídeos ou mais para comparar e algum que rendeu.
        </p>
      ) : (
        <ul aria-label="Temas que mais renderam" className="grid grid-cols-[minmax(0,1fr)]">
          {highlights.map(({ topic, judged, bestVideo }) => (
            <li key={topic.id} className="grid gap-0.5 break-words border-t border-line py-2 first:border-t-0 first:pt-0">
              <p className="text-[14px] font-semibold leading-snug">{topic.name}</p>
              <p className="text-[12px] text-ink-2">
                {topic.verdicts.performed} de {judged} {topic.verdicts.performed === 1 ? 'rendeu' : 'renderam'}
              </p>
              <p className="text-[13px] leading-snug">
                <ExternalLink href={buildVideoUrl(bestVideo.id)}>{bestVideo.title}</ExternalLink>
              </p>
              <p className="flex flex-wrap items-center gap-x-1.5 text-[12px] text-ink-2">
                <span>{bestVideo.channelName}</span>
                <span>
                  · {bestVideo.views === null ? <NotMeasured reason="Visualizações não coletadas" /> : `${formatNumber(bestVideo.views)} visualizações`}
                </span>
                <span>
                  ·{' '}
                  {bestVideo.timesChannelMedian === null ? (
                    <NotMeasured reason={explainMissingChannelMedian(bestVideo)} />
                  ) : (
                    `${formatRatio(bestVideo.timesChannelMedian)} vezes o normal do canal`
                  )}
                </span>
                {bestVideo.viewsPerSubscriber !== null && <span>· {formatRatio(bestVideo.viewsPerSubscriber)} por inscrito</span>}
              </p>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="justify-self-start text-[12px] font-bold text-brand" onClick={() => scrollToSection(CHAPTERS.topics.anchor)}>
        ver todos os temas
      </button>
    </div>
  )
}
