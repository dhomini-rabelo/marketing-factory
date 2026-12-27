import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import type { Inspiration } from '@/pages/channel/tiktok/utils/inspirations'
import { isExample, isWebUrl, NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'

const NO_CAPTION_TEXT = 'legenda: não informada'

function describeQuote({ from, opening, caption }: Inspiration): string {
  if (opening) return `“${opening}”`
  if (from !== 'post') return `abertura: ${NOT_INFORMED}`

  return caption ? `legenda: “${caption}”` : NO_CAPTION_TEXT
}

export function OpportunitiesInspirationQuote({ inspiration }: { inspiration: Inspiration }) {
  const { publisher, format, url, evidence } = inspiration
  const isCaption = inspiration.from === 'post' && !inspiration.opening

  return (
    <div className="grid content-start gap-0.5">
      <p className={`text-[13px] leading-snug text-ink ${isCaption ? 'line-clamp-3' : ''}`}>
        {describeQuote(inspiration)}
      </p>
      <p className="flex flex-wrap items-baseline gap-x-1 text-[11px] text-ink-3">
        <span className="font-semibold text-ink-2">{publisher}</span>
        <span>· {format}</span>
        {evidence && isExample(evidence) && <SourceMark kind="example" />}
        {url && isWebUrl(url) && (
          <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
            abrir
          </a>
        )}
      </p>
    </div>
  )
}
