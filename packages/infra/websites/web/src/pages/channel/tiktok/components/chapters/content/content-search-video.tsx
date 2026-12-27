import { TiktokStatementKind } from '@/api/models/tiktok-round-data'
import { ABSENCE_CLASSES } from '@/pages/channel/tiktok/components/chapters/content/content-class-names'
import { KindChip } from '@/pages/channel/tiktok/components/shared/kind-chip'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { type CategoryVideo } from '@/pages/channel/tiktok/utils/category-searches'
import { describeAccount } from '@/pages/channel/tiktok/utils/describe-account'
import { describeBrand } from '@/pages/channel/tiktok/utils/describe-category-searches'
import { formatDay } from '@/pages/channel/tiktok/utils/number-format'
import { describeUgcViews } from '@/pages/channel/tiktok/utils/post-views'
import { isMissing } from '@/pages/channel/tiktok/utils/round-values'
import { readVideoOrigin } from '@/pages/channel/tiktok/utils/video-origin'

export function ContentSearchVideo({ video }: { video: CategoryVideo }) {
  const { round } = useTiktokRound()
  const study = readTiktokPages(round.data)
  const { post, position, day, brand } = video
  const country = study && readVideoOrigin(study, post.videoId).country

  return (
    <li>
      <p>
        {position}º ·{' '}
        <a href={post.url} target="_blank" rel="noopener noreferrer" className="font-bold text-brand">
          {describeAccount(post.account)}
        </a>
        {brand && ` · marca ${describeBrand(brand)}`} · {describeUgcViews(post)} · {formatDay(day)} ·{' '}
        {isMissing(post.format) ? (
          <span className={ABSENCE_CLASSES}>formato: sem dado</span>
        ) : (
          <>
            {post.format.text} <KindChip kind={TiktokStatementKind.HYPOTHESIS} />
          </>
        )}
      </p>
      <p className="text-[11.5px] text-ink-3">{country ?? <span className={ABSENCE_CLASSES}>país não confirmado</span>}</p>
      <p className="break-words text-[11.5px] text-ink-2">
        {isMissing(post.caption) ? <span className={ABSENCE_CLASSES}>legenda: sem dado</span> : post.caption}
      </p>
    </li>
  )
}
