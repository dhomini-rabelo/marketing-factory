import type { XPost, XRepresentativePost } from '@/api/models/x-competitor'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XMetricList } from '@/pages/x/components/common/x-metric-list'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { XMentionCard } from '@/pages/x/components/competitor/mentions/x-mention-card'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { findXMomentEvidence, type XMoment } from '@/pages/x/utils/x-moments'

type XMomentPostProps = {
  author: string
  post: XPost | XRepresentativePost
}

function XMomentPost({ author, post }: XMomentPostProps) {
  return (
    <li className="grid content-start gap-2 [overflow-wrap:anywhere]">
      <p className="text-xs text-ink-2">
        {author} · {formatXDate(post.publishedAt)}
      </p>
      <XQuote
        text={post.text}
        language={post.language}
        translation={post.textPt}
        isTruncated={post.textTruncated}
      />
      <XMetricList metrics={post.metrics} isApproximate={post.metricsApproximate} />
      <p className="text-xs">
        <XExternalLink href={post.url}>Abrir no X</XExternalLink>
      </p>
    </li>
  )
}

export function XMomentEvidence({ moment }: { moment: XMoment }) {
  const { competitor } = moment
  const { posts, representativePosts, mentions, otherUrls } = findXMomentEvidence(moment)
  const hasEvidence = [posts, representativePosts, mentions, otherUrls].some(
    (items) => items.length > 0,
  )

  if (!hasEvidence) {
    return <p className="text-[13px] text-ink-2">Nenhum post ou menção ligado a este momento.</p>
  }

  return (
    <>
      {posts.length + representativePosts.length > 0 && (
        <ul aria-label="Posts" className="grid items-start gap-3 md:grid-cols-2">
          {posts.map((post) => (
            <XMomentPost key={post.url} author={competitor.name} post={post} />
          ))}
          {representativePosts.map(({ representative, post }) => (
            <XMomentPost
              key={post.url}
              author={`${representative.name} (@${representative.handle})`}
              post={post}
            />
          ))}
        </ul>
      )}
      {mentions.length > 0 && (
        <ul aria-label="Menções" className="grid items-start gap-3 md:grid-cols-2">
          {mentions.map((mention) => (
            <XMentionCard
              key={mention.url}
              mention={mention}
              competitor={competitor}
              isFocusTarget={false}
            />
          ))}
        </ul>
      )}
      {otherUrls.map((url) => (
        <p key={url} className="text-xs">
          <XExternalLink href={url}>Abrir no X</XExternalLink>
        </p>
      ))}
    </>
  )
}
