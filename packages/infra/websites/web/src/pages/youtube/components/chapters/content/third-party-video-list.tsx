import type { YoutubeThirdPartyVideo } from '@/api/models/youtube-research'
import { formatCalendarDate } from '@/layout/utils/format-calendar-date'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { ExternalLink } from '@/layout/components/common/external-link'
import { buildVideoUrl } from '@/pages/youtube/utils/format-youtube-values'
import { LANGUAGE_LABELS, VIDEO_TYPE_LABELS } from '@/pages/youtube/utils/youtube-labels'

export function ThirdPartyVideoList({ videos }: { videos: YoutubeThirdPartyVideo[] }) {
  return (
    <ul className="grid gap-2">
      {videos.map((video) => (
        <li key={video.id} className="grid min-w-0 gap-px text-[13px] [overflow-wrap:anywhere]">
          <ExternalLink href={buildVideoUrl(video.id)}>{video.title}</ExternalLink>
          <small className="text-[11.5px] text-ink-3">
            <b className="font-bold text-ink">{formatNumber(video.views)} visualizações</b>
            {` · ${video.channelName} · ${VIDEO_TYPE_LABELS[video.type]} · ${LANGUAGE_LABELS[video.language]}`}
            {video.publishedAt !== null && ` · ${formatCalendarDate(video.publishedAt.slice(0, 7))}`}
            {video.mainBrand !== null && ` · ${video.mainBrand}`}
          </small>
          {video.summary && <p className="text-[12.5px] leading-normal text-ink-2">{video.summary}</p>}
        </li>
      ))}
    </ul>
  )
}
