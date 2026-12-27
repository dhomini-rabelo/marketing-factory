import type { InstagramAnswerSources, InstagramVisual } from '@/api/models/instagram'
import { InstagramVisualKind } from '@/api/models/instagram'
import { BarsVisual } from '@/pages/instagram/components/questions/visuals/bars-visual'
import { ComparisonVisual } from '@/pages/instagram/components/questions/visuals/comparison-visual'
import { QuotesVisual } from '@/pages/instagram/components/questions/visuals/quotes-visual'
import { TableVisual } from '@/pages/instagram/components/questions/visuals/table-visual'
import { VideosVisual } from '@/pages/instagram/components/questions/visuals/videos-visual'

type VisualBlockProps = {
  visual: InstagramVisual
  sources: InstagramAnswerSources
}

export function VisualBlock({ visual, sources }: VisualBlockProps) {
  return (
    <figure aria-label={visual.title} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2">
      <figcaption className="flex flex-wrap items-baseline gap-x-2 border-b border-line pb-1">
        <b className="text-[14px]">{visual.title}</b>
        {visual.note && <span className="text-[12px] text-ink-3">{visual.note}</span>}
      </figcaption>
      {visual.kind === InstagramVisualKind.TABLE && (
        <TableVisual visual={visual} sources={sources} />
      )}
      {visual.kind === InstagramVisualKind.BARS && <BarsVisual visual={visual} />}
      {visual.kind === InstagramVisualKind.COMPARISON && <ComparisonVisual visual={visual} />}
      {visual.kind === InstagramVisualKind.QUOTES && (
        <QuotesVisual visual={visual} sources={sources} />
      )}
      {visual.kind === InstagramVisualKind.VIDEOS && (
        <VideosVisual visual={visual} sources={sources} />
      )}
    </figure>
  )
}
