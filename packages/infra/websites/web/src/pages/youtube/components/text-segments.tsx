import type { TextSegment } from '@/api/models/youtube-research'
import { ExternalLink } from '@/pages/youtube/components/external-link'

type TextSegmentsProps = {
  segments: TextSegment[]
}

export function TextSegments({ segments }: TextSegmentsProps) {
  return segments.map((segment, index) =>
    segment.url ? (
      <ExternalLink key={index} href={segment.url}>
        {segment.text}
      </ExternalLink>
    ) : (
      <span key={index}>{segment.text}</span>
    ),
  )
}
