import { TiktokPostKind, type TiktokSavedPage } from '@/api/models/tiktok-round-data'
import {
  describePostContent,
  describePostViews,
} from '@/pages/channel/tiktok/components/chapters/competitors/utils/describe-post'
import { formatDay } from '@/pages/channel/tiktok/utils/number-format'
import type { DatedPost } from '@/pages/channel/tiktok/utils/profile-reading'
import { isStillReceivingViews } from '@/pages/channel/tiktok/utils/view-comparison'

type CompetitorsPostItemProps = { dated: DatedPost; pages: TiktokSavedPage[]; readDay: number }

export function CompetitorsPostItem({ dated, pages, readDay }: CompetitorsPostItemProps) {
  const { post, day } = dated
  const content = describePostContent(post)

  return (
    <li className="grid gap-0.5 bg-card px-3 py-2 text-[12.5px]">
      <p className="flex flex-wrap gap-x-2">
        <b>{describePostViews(post.views)}</b>
        <span className="text-ink-3">{formatDay(day)}</span>
        <span className="text-ink-3">{post.kind === TiktokPostKind.PHOTO ? 'fotos' : 'vídeo'}</span>
        {post.pinned && <span className="text-ink-3">fixado</span>}
        {day === readDay && <span className="text-ink-3">ainda não contado no ritmo</span>}
        {isStillReceivingViews(pages, post) && (
          <span className="text-ink-3">ainda recebendo visualizações</span>
        )}
        <a href={post.url} target="_blank" rel="noreferrer" className="ml-auto font-bold text-brand">
          abrir no TikTok
        </a>
      </p>
      <p className="line-clamp-2 break-words text-ink-2">{content.caption}</p>
      <p className="text-[11.5px] text-ink-3">{content.sheet}</p>
    </li>
  )
}
