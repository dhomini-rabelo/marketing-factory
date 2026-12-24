import type { TextSegment } from '@/api/models/youtube-research'
import { ExternalLink } from '@/pages/youtube/components/external-link'

type TextSegmentsProps = {
  segments: TextSegment[]
}

const LOWERCASE_BRAND = 'tl;dv'

function capitalizeFirst(text: string): string {
  if (text.startsWith(LOWERCASE_BRAND)) return text
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function TextSegments({ segments }: TextSegmentsProps) {
  return segments.map((segment, index) => {
    const text = index === 0 ? capitalizeFirst(segment.text) : segment.text

    return segment.url ? (
      <ExternalLink key={index} href={segment.url}>
        {text}
      </ExternalLink>
    ) : (
      <span key={index}>{text}</span>
    )
  })
}
