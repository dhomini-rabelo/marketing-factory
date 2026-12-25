import { PostImagesIndicator } from '@/pages/seo/components/post-calendar/post-images-indicator'
import { PostTextIndicator } from '@/pages/seo/components/post-calendar/post-text-indicator'
import { usePostContentsData } from '@/pages/seo/hooks/use-post-contents-data'
import { formatCalendarDate } from '@/pages/search-performance/utils/format-snapshot-values'
import { buildPostKey } from '@/pages/seo/utils/build-post-key'
import { sortGeneratedPosts } from '@/pages/seo/utils/sort-generated-posts'
import { splitPostImages } from '@/pages/seo/utils/split-post-images'
import type { PlannedPost } from '@/pages/seo/utils/post-calendar-types'

type GeneratedPostsListProps = {
  projectId: string
  posts: PlannedPost[]
  onOpenPost: (post: PlannedPost) => void
}

export function GeneratedPostsList({ projectId, posts, onOpenPost }: GeneratedPostsListProps) {
  const { state } = usePostContentsData({ projectId, enabled: true })
  const generatedPosts = sortGeneratedPosts(posts)

  return (
    <article aria-label="Posts gerados" className="grid gap-3 rounded-3 bg-card p-4 shadow-1">
      <h3 className="text-[15px] font-bold">Posts gerados</h3>
      {generatedPosts.length === 0 ? (
        <p className="text-[13.5px] text-ink-3">Nenhum post gerado ainda.</p>
      ) : (
        <ul className="grid divide-y divide-line">
          {generatedPosts.map((post) => {
            const saved = state.contentsByPost?.get(buildPostKey(post.date, post.title))
            const imageCount = saved ? splitPostImages(saved.content).images.length : 0

            return (
              <li key={buildPostKey(post.date, post.title)}>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 py-2 text-left text-[13.5px] hover:bg-bg"
                  onClick={() => onOpenPost(post)}
                >
                  <span className="w-[64px] flex-none tabular-nums text-ink-2">
                    {formatCalendarDate(post.date).slice(0, 5)}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium">{post.title}</span>
                  {state.contentsByPost && <PostTextIndicator hasText={Boolean(saved)} />}
                  {imageCount > 0 && <PostImagesIndicator count={imageCount} />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </article>
  )
}
