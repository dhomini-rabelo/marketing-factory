import type { XCompetitor } from '@/api/models/x'
import { X_COMPARISON_NOTE_CLASS_NAME } from '@/pages/x/components/overview/x-comparison-class-names'
import { formatXCount } from '@/pages/x/utils/format-x-number'
import { describeXMentionsCaveat } from '@/pages/x/utils/x-comparison'

type XComparisonMentionsProps = {
  competitor: XCompetitor
}

export function XComparisonMentions({ competitor }: XComparisonMentionsProps) {
  const count = competitor.mentions.length
  const caveat = describeXMentionsCaveat(competitor)

  if (count === 0 && caveat) {
    return <span className="text-ink-2">{caveat}</span>
  }

  return (
    <>
      {formatXCount(count)}
      {caveat && <p className={X_COMPARISON_NOTE_CLASS_NAME}>{caveat}</p>}
    </>
  )
}
