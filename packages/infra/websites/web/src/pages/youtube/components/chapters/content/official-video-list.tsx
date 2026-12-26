import type { YoutubeOfficialVideo } from '@/api/models/youtube-research'
import { formatCalendarDate } from '@/layout/utils/format-calendar-date'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { ExternalLink } from '@/layout/components/common/external-link'
import { buildVideoUrl, formatDuration } from '@/pages/youtube/utils/format-youtube-values'

export function OfficialVideoList({ videos }: { videos: YoutubeOfficialVideo[] }) {
  return (
    <ul className="grid gap-2">
      {videos.map((video) => (
        <li key={video.id} className="grid min-w-0 gap-px text-[13px] [overflow-wrap:anywhere]">
          <ExternalLink href={buildVideoUrl(video.id)}>{video.title}</ExternalLink>
          <small className="text-[11.5px] text-ink-3">
            <b className="font-bold text-ink">{formatNumber(video.views)} visualizações</b>
            {' · '}
            {video.timesChannelMedian === null ? (
              <NotMeasured
                label="vezes a mediana: não medido"
                reason="Canal sem lista de vídeos coletada."
              />
            ) : (
              `${formatNumber(video.timesChannelMedian)}× a mediana do canal`
            )}
            {' · '}
            {video.likesPerThousandViews === null ? (
              <NotMeasured label="curtidas: não medido" reason="Curtidas ocultas ou não coletadas." />
            ) : (
              `${formatNumber(video.likesPerThousandViews)} curtidas por mil visualizações`
            )}
            {' · '}
            {video.durationSeconds === null ? (
              <NotMeasured label="duração: não medido" reason="A coleta não trouxe a duração." />
            ) : (
              formatDuration(video.durationSeconds)
            )}
            {' · '}
            {video.publishedAt === null ? (
              <NotMeasured label="data: não medido" reason="A coleta não trouxe a data." />
            ) : (
              `por volta de ${formatCalendarDate(video.publishedAt.slice(0, 7))}`
            )}
          </small>
        </li>
      ))}
    </ul>
  )
}
