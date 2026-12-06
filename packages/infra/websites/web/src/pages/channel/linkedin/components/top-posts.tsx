import { FormatChip } from '@/pages/channel/linkedin/components/format-chip'
import { PostMetrics } from '@/pages/channel/linkedin/components/post-metrics'
import { MetricValue } from '@/pages/channel/linkedin/components/metric-value'
import { formatPostDate, splitTitle } from '@/pages/channel/linkedin/utils/calculos'
import type { LinkedinPost } from '@/api/models/linkedin-competitor'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'

type TopPostsProps = {
  posts: LinkedinPost[]
}

export function TopPosts({ posts }: TopPostsProps) {
  return (
    <OverviewSection position={2} title="Os 5 posts de maior reação" note="exemplos em destaque, só posts autorais">
      <ol className="grid grid-cols-5 gap-3 px-5 pb-5 pt-1">
        {posts.map((post, index) => (
          <li key={post.url} data-post={post.url} className="grid min-w-0 content-start gap-2 rounded-2 border border-line p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="grid size-[22px] place-items-center rounded-full bg-brand-soft text-xs font-bold text-brand-deep">
                {index + 1}
              </span>
              <FormatChip format={post.format} />
            </div>
            <b className="font-brand text-[22px] font-extrabold leading-none tracking-[-0.02em]">
              <MetricValue value={post.reactions} />
              <small className="ml-1 text-[11px] font-semibold text-ink-3">reações</small>
            </b>
            <p className="line-clamp-4 break-words text-[13px] font-semibold leading-snug">{splitTitle(post.text).title}</p>
            <PostMetrics post={post} shouldShowReactions={false} />
            <span className="text-[12px] text-ink-3">{formatPostDate(post.publishedAt)}</span>
            <a href={post.url} target="_blank" rel="noopener noreferrer" className="text-[12.5px] font-semibold text-brand">
              abrir post
            </a>
          </li>
        ))}
      </ol>
    </OverviewSection>
  )
}
