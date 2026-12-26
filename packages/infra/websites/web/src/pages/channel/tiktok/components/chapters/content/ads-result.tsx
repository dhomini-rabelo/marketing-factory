import { describeClickRange } from '@/pages/channel/tiktok/components/chapters/content/describe-click-range'
import type { AnnotatedItem } from '@/pages/channel/tiktok/utils/annotated-items'
import { describeMissing, isMissing, NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'

export function AdsResult({ item }: { item: AnnotatedItem }) {
  const likes = item.likes ?? { missing: NOT_INFORMED }
  const clickRank = describeClickRange(item.clickRank ?? { missing: NOT_INFORMED })

  return (
    <span className="grid gap-0.5">
      {isMissing(likes) ? (
        <span title={describeMissing(likes)} className="italic text-attention">
          curtidas: sem dado
        </span>
      ) : (
        <span>{likes} curtidas</span>
      )}
      {isMissing(clickRank) ? (
        <span title={describeMissing(clickRank)} className="italic text-attention">
          cliques: sem dado
        </span>
      ) : (
        <span className="text-ink-2">{clickRank}</span>
      )}
    </span>
  )
}
