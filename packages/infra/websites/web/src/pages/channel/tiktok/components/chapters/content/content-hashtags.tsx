import type { TiktokMarket } from '@/api/models/tiktok-round-data'
import { EvidenceView } from '@/pages/channel/tiktok/components/shared/evidence-view'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { CollectedPart, explainEmpty } from '@/pages/channel/tiktok/utils/empty-reason'

export function ContentHashtags({ market }: { market: TiktokMarket }) {
  const { round } = useTiktokRound()
  const hashtags = round.data.content.hashtags[market]

  if (hashtags.length === 0) {
    return (
      <p className="text-[12px] italic text-attention">
        {explainEmpty(round.data, { part: CollectedPart.HASHTAGS, market })}
      </p>
    )
  }

  return (
    <ul className="grid content-start gap-2">
      {hashtags.map((hashtag, index) => (
        <li key={`${hashtag.tag}-${index}`} className="grid gap-0.5 border-b border-line pb-2 text-[13px] last:border-b-0">
          <p>
            <b className="mr-2 font-mono">{hashtag.tag}</b>
            <span className="text-ink-2">{hashtag.note}</span>
          </p>
          <EvidenceView evidence={hashtag.evidence} />
        </li>
      ))}
    </ul>
  )
}
