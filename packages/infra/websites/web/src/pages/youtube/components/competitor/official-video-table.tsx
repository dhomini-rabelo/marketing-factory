import type { YoutubeOfficialVideo } from '@/api/models/youtube-research'
import { formatCalendarDate } from '@/layout/utils/format-calendar-date'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { CELL_CLASS, HEAD_CELL_CLASS, NUMBER_CELL_CLASS, NUMBER_HEAD_CELL_CLASS } from '@/pages/seo/utils/table-styles'
import { ExternalLink } from '@/layout/components/common/external-link'
import { buildVideoUrl, formatDuration } from '@/pages/youtube/utils/format-youtube-values'

export function OfficialVideoTable({ videos }: { videos: YoutubeOfficialVideo[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-[13px]">
        <thead>
          <tr>
            <th scope="col" className={`${HEAD_CELL_CLASS} w-[42%]`}>Vídeo</th>
            <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Visualizações</th>
            <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Vezes a mediana</th>
            <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Curtidas por mil</th>
            <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Duração</th>
            <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Publicado por volta de</th>
          </tr>
        </thead>
        <tbody>
          {videos.map((video) => (
            <tr key={video.id}>
              <td className={`${CELL_CLASS} [overflow-wrap:anywhere]`}>
                <ExternalLink href={buildVideoUrl(video.id)}>{video.title}</ExternalLink>
              </td>
              <td className={NUMBER_CELL_CLASS}>{formatNumber(video.views)}</td>
              <td className={NUMBER_CELL_CLASS}>
                {video.timesChannelMedian === null ? (
                  <NotMeasured reason="Canal sem lista de vídeos coletada." />
                ) : (
                  `${formatNumber(video.timesChannelMedian)}×`
                )}
              </td>
              <td className={NUMBER_CELL_CLASS}>
                {video.likesPerThousandViews === null ? (
                  <NotMeasured reason="Curtidas ocultas ou não coletadas." />
                ) : (
                  formatNumber(video.likesPerThousandViews)
                )}
              </td>
              <td className={`${NUMBER_CELL_CLASS} whitespace-nowrap`}>
                {video.durationSeconds === null ? (
                  <NotMeasured reason="A coleta não trouxe a duração." />
                ) : (
                  formatDuration(video.durationSeconds)
                )}
              </td>
              <td className={NUMBER_CELL_CLASS}>
                {video.publishedAt === null ? (
                  <NotMeasured reason="A coleta não trouxe a data." />
                ) : (
                  formatCalendarDate(video.publishedAt.slice(0, 7))
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
