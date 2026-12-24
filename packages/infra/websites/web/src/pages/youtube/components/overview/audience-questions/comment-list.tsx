import type { YoutubeComment } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { formatCount } from '@/pages/seo/utils/format-count'
import { ExternalLink } from '@/pages/youtube/components/external-link'
import { formatBrand } from '@/pages/youtube/utils/format-brand'
import { buildVideoUrl } from '@/pages/youtube/utils/format-youtube-values'
import { LANGUAGE_LABELS } from '@/pages/youtube/utils/youtube-labels'

type CommentListProps = {
  comments: YoutubeComment[]
  competitorNames: string[]
  isGroupedByBrandAndKind?: boolean
}

function formatLikes(likes: number | null): string {
  if (likes === null) return 'curtidas não medidas'
  return likes === 1 ? formatCount(likes, 'curtida', 'curtidas') : `${formatNumber(likes)} curtidas`
}

export function CommentList({ comments, competitorNames, isGroupedByBrandAndKind = false }: CommentListProps) {
  return (
    <ul className="grid gap-2.5">
      {comments.map((comment, index) => (
        <li key={index} className="border-t border-line pt-2 text-[12.5px] leading-normal">
          <p className="text-[11.5px] text-ink-3 first-letter:uppercase">
            {[
              isGroupedByBrandAndKind || comment.brand === null ? null : formatBrand(comment.brand, competitorNames),
              comment.topic, LANGUAGE_LABELS[comment.language], formatLikes(comment.likes)]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <p className="first-letter:uppercase">{comment.summary}</p>
          {comment.quote && <p className="text-ink-2 italic">“{comment.quote}”</p>}
          <ExternalLink href={buildVideoUrl(comment.videoId)}>{comment.videoTitle}</ExternalLink>
        </li>
      ))}
    </ul>
  )
}
