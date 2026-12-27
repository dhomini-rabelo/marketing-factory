import { XIndicatorNote } from '@/api/models/x-indicators'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXFewPosts } from '@/pages/x/utils/format-x-number'

type XRowFewPostsNoteProps = {
  indicatorKeys: string[]
}

export function XRowFewPostsNote({ indicatorKeys }: XRowFewPostsNoteProps) {
  const { indicators } = useXRound()
  const samples = (indicators?.indicators ?? [])
    .filter(
      (indicator) =>
        indicatorKeys.includes(indicator.key) &&
        indicator.value !== null &&
        indicator.note === XIndicatorNote.FEW_POSTS,
    )
    .map((indicator) => indicator.sample)

  if (samples.length === 0) {
    return null
  }

  return (
    <span className="block text-xs font-normal text-ink-2">
      {formatXFewPosts([...new Set(samples)])}
    </span>
  )
}
