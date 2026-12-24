import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { ExternalLink } from '@/pages/youtube/components/external-link'
import { ShowMoreButton } from '@/pages/youtube/components/study/show-more-button'
import { useCappedItems } from '@/pages/youtube/hooks/use-capped-items'
import type { SponsoredBrand } from '@/pages/youtube/utils/creator-summary'
import { buildVideoUrl } from '@/pages/youtube/utils/format-youtube-values'

export function SponsoredBrandRow({ brand, videos }: SponsoredBrand) {
  const { state, actions } = useCappedItems(videos)

  return (
    <tr className="border-t border-line align-top [overflow-wrap:anywhere]">
      <td className="py-1.5 pr-3 font-bold">{brand}</td>
      <td className="py-1.5 pr-3 tabular-nums">{formatNumber(videos.length)}</td>
      <td className="py-1.5">
        <ul className="grid gap-0.5">
          {state.visibleItems.map((video) => (
            <li key={video.id}>
              <ExternalLink href={buildVideoUrl(video.id)}>{video.title}</ExternalLink>
              <span className="text-[11.5px] text-ink-3">
                {' '}
                · {video.channelName} · {formatNumber(video.views)} visualizações
                {video.sponsor && video.mainBrand ? ` · o vídeo é sobre ${video.mainBrand}` : null}
              </span>
            </li>
          ))}
        </ul>
        <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
      </td>
    </tr>
  )
}
