import {
  describeUgcOrigin,
  writeUgcCaption,
} from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'
import { findCreatorFollowers } from '@/pages/channel/tiktok/components/chapters/creators/utils/find-creator-followers'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import type { UgcVideo } from '@/pages/channel/tiktok/utils/brand-ugc'
import { describeAccount } from '@/pages/channel/tiktok/utils/describe-account'
import { formatDay } from '@/pages/channel/tiktok/utils/number-format'
import { describeUgcViews } from '@/pages/channel/tiktok/utils/post-views'

export function CreatorsUgcVideo({ video }: { video: UgcVideo }) {
  const { round } = useTiktokRound()
  const { post, day, reason } = video
  const followers = findCreatorFollowers(readTiktokPages(round.data), post.account)

  return (
    <li>
      <p>
        <a href={post.url} target="_blank" rel="noopener noreferrer" className="font-bold text-brand">
          {describeAccount(post.account)}
        </a>{' '}
        · {describeUgcViews(post)} · {formatDay(day)}
      </p>
      <p className="text-[11.5px] text-ink-3">{describeUgcOrigin(video, followers)}</p>
      <details className="text-[11.5px]">
        <summary className="cursor-pointer text-ink-3">ver legenda e motivo</summary>
        <p className="break-words text-ink-2">{writeUgcCaption(post)}</p>
        <p className="break-words text-ink-3">Por que conta: {reason} (hipótese)</p>
      </details>
    </li>
  )
}
