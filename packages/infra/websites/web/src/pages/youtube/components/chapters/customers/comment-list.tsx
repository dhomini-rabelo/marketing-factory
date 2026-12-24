import type { YoutubeComment } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { formatCount } from '@/pages/seo/utils/format-count'
import { ExternalLink } from '@/pages/youtube/components/external-link'
import { buildVideoUrl } from '@/pages/youtube/utils/format-youtube-values'
import { LANGUAGE_LABELS } from '@/pages/youtube/utils/youtube-labels'

function formatLikes(likes: number | null): string {
  if (likes === null) return 'curtidas não medidas'
  return likes === 1 ? formatCount(likes, 'curtida', 'curtidas') : `${formatNumber(likes)} curtidas`
}

export function CommentList({ comments }: { comments: YoutubeComment[] }) {
  return (
    <ul className="grid gap-2.5 break-words">
      {comments.map((comment, position) => (
        <li key={position} className="border-t border-line pt-2 text-[12.5px] leading-normal">
          <p className="text-[11.5px] text-ink-3 first-letter:uppercase">
            {[comment.brand, comment.topic, LANGUAGE_LABELS[comment.language], formatLikes(comment.likes)]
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
