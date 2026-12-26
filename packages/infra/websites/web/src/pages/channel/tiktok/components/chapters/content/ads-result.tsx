import type { TiktokMissing } from '@/api/models/tiktok-round-data'
import { describeClickRange } from '@/pages/channel/tiktok/components/chapters/content/describe-click-range'
import { ValueText } from '@/pages/channel/tiktok/components/shared/value-text'
import type { AnnotatedItem } from '@/pages/channel/tiktok/utils/annotated-items'
import { describeMissing, isMissing, NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'

type MissingResultProps = {
  label: string
  value: TiktokMissing
  isDetailed: boolean
}

function MissingResult({ label, value, isDetailed }: MissingResultProps) {
  const reason = describeMissing(value)

  return (
    <span className="grid">
      <span title={reason} className="italic text-attention">
        {label}: sem dado
      </span>
      {isDetailed && <span className="text-[11.5px] text-ink-3">{reason}</span>}
    </span>
  )
}

export function AdsResult({ item, isDetailed = false }: { item: AnnotatedItem; isDetailed?: boolean }) {
  if (item.source === 'video') {
    return <ValueText value={item.views ?? { missing: NOT_INFORMED }} fallback={isDetailed ? undefined : 'sem dado'} />
  }

  const likes = item.likes ?? { missing: NOT_INFORMED }
  const clickRank = describeClickRange(item.clickRank ?? { missing: NOT_INFORMED })

  return (
    <span className="grid gap-0.5">
      {isMissing(likes) ? (
        <MissingResult label="curtidas" value={likes} isDetailed={isDetailed} />
      ) : (
        <span>{likes} curtidas</span>
      )}
      {isMissing(clickRank) ? (
        <MissingResult label="cliques" value={clickRank} isDetailed={isDetailed} />
      ) : (
        <span className="text-ink-2">{clickRank}</span>
      )}
    </span>
  )
}
