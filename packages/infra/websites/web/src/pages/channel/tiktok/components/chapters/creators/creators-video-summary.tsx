import type { TiktokCreator } from '@/api/models/tiktok-round-data'
import { quoteOpening } from '@/pages/channel/tiktok/components/chapters/content/quote-opening'
import { describeFormat } from '@/pages/channel/tiktok/utils/annotated-items'
import { isMissing, isWebUrl, readListed } from '@/pages/channel/tiktok/utils/round-values'

export function CreatorsVideoSummary({ creator }: { creator: TiktokCreator }) {
  const { handle, country, type, video } = creator
  const url = video.evidence.origin === 'example' ? null : video.evidence.url

  return (
    <div className="grid gap-0.5 wrap-anywhere">
      <p className="text-[13px] font-bold">{handle}</p>
      <p className="text-[11px] leading-snug text-ink-3">
        {country} · {type}
      </p>
      <p className="pt-0.5 text-[13px] leading-snug">{quoteOpening(video.opening)}</p>
      <p className="text-[11px] leading-snug text-ink-2">
        {describeFormat(video)} · {readListed(video.sheet.tone)} · {video.sheet.theme.text} ·{' '}
        {isMissing(video.views) ? (
          <span className="italic text-attention">visualizações: sem dado</span>
        ) : (
          `${video.views} visualizações`
        )}
        {url && isWebUrl(url) && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
            className="ml-1.5 font-semibold text-brand"
          >
            ver vídeo
          </a>
        )}
      </p>
    </div>
  )
}
