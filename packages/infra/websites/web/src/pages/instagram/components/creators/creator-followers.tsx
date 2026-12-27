import type { InstagramCreator } from '@/api/models/instagram'
import {
  describeCreatorFollowers,
  FOLLOWERS_ORIGIN_LABELS,
  formatListDate,
} from '@/pages/instagram/utils/creator-labels'
import { formatDate } from '@/pages/instagram/utils/format'

type CreatorFollowersProps = {
  creator: InstagramCreator
}

export function CreatorFollowers({ creator }: CreatorFollowersProps) {
  const { followers } = creator

  if (!followers) return <p>seguidores no Instagram: {describeCreatorFollowers(creator)}</p>

  return (
    <p>
      seguidores no Instagram: {describeCreatorFollowers(creator)}
      {followers.asPublished && ` (publicado como "${followers.asPublished}")`}
      {followers.dateOnSource && ` · data na fonte: ${formatListDate(followers.dateOnSource)}`}
      {` · lido em ${formatDate(followers.readAt)} · fonte: `}
      {followers.sourceUrl ? (
        <a
          href={followers.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-brand"
        >
          {FOLLOWERS_ORIGIN_LABELS[followers.origin]} ↗
        </a>
      ) : (
        FOLLOWERS_ORIGIN_LABELS[followers.origin]
      )}
    </p>
  )
}
