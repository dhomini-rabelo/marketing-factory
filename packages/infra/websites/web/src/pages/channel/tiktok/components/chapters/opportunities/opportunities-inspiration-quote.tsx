import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import type { Inspiration } from '@/pages/channel/tiktok/utils/inspirations'
import { isExample, isWebUrl, NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'

export function OpportunitiesInspirationQuote({ inspiration }: { inspiration: Inspiration }) {
  const { opening, publisher, format, evidence } = inspiration
  const url = evidence.origin === 'example' ? null : evidence.url

  return (
    <div className="grid content-start gap-0.5">
      <p className="text-[13px] leading-snug text-ink">
        {opening ? `“${opening}”` : `abertura: ${NOT_INFORMED}`}
      </p>
      <p className="flex flex-wrap items-baseline gap-x-1 text-[11px] text-ink-3">
        <span className="font-semibold text-ink-2">{publisher}</span>
        <span>· {format}</span>
        {isExample(evidence) && <SourceMark kind="example" />}
        {url && isWebUrl(url) && (
          <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
            abrir
          </a>
        )}
      </p>
    </div>
  )
}
