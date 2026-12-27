import type { XPost } from '@/api/models/x-competitor'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { X_FORMAT_LABELS, X_OPENING_LABELS } from '@/pages/x/utils/x-labels'
import {
  describeXMultiple,
  formatXAge,
  formatXPosition,
  formatXVideoDuration,
} from '@/pages/x/utils/x-posts'
import { X_NOT_CALCULATED } from '@/pages/x/utils/format-x-number'

type XPostHeadlineProps = {
  post: XPost
}

export function XPostHeadline({ post }: XPostHeadlineProps) {
  const { round, indicators } = useXRound()
  const indicator = indicators?.posts.find((item) => item.url === post.url)
  const coverage = round.competitors
    .find((competitor) => competitor.posts.some((item) => item.url === post.url))
    ?.coverage.find((item) => item.quarter === indicator?.quarter)
  const duration = post.videoDurationSeconds
  const format = X_FORMAT_LABELS[post.format]
  const multiple = describeXMultiple(post, indicators)
  const title =
    multiple === X_NOT_CALCULATED ? 'Sem comparação com o normal da conta' : multiple
  const details = [
    duration === null ? format : `${format}, ${formatXVideoDuration(duration)}`,
    post.theme ?? 'sem tema',
    `Abertura: ${X_OPENING_LABELS[post.opening]}`,
    formatXDate(post.publishedAt),
    indicator && formatXAge(indicator.ageDays),
    indicator && formatXPosition(indicator, coverage),
  ].filter(Boolean)

  return (
    <div className="grid gap-0.5">
      <p className="text-base font-bold">{title}</p>
      <p className="text-[13px] text-ink-2">{details.join(' · ')}</p>
    </div>
  )
}
