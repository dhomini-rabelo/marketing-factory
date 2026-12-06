import { useState } from 'react'
import { cn } from '@/layout/utils/styles'
import { PostsTableRow } from '@/pages/channel/linkedin/components/posts-table-row'
import { sortByDate, sortByReactions } from '@/pages/channel/linkedin/utils/calculos'
import type { LinkedinPost } from '@/api/models/linkedin-competitor'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { HEAD_CELL_CLASS, NUMBER_HEAD_CELL_CLASS } from '@/pages/seo/utils/table-styles'

const VISIBLE_POSTS = 5

type SortMode = 'reactions' | 'date'

const SORT_LABELS: Record<SortMode, string> = {
  reactions: 'Maiores reações',
  date: 'Mais recentes',
}

type PostsTableProps = {
  posts: LinkedinPost[]
}

export function PostsTable({ posts }: PostsTableProps) {
  const [sortMode, setSortMode] = useState<SortMode>('reactions')
  const [shouldShowAll, setShouldShowAll] = useState(false)
  const [openUrl, setOpenUrl] = useState<string | null>(null)

  const sortedPosts = sortMode === 'reactions' ? sortByReactions(posts) : sortByDate(posts)
  const visiblePosts = shouldShowAll ? sortedPosts : sortedPosts.slice(0, VISIBLE_POSTS)

  return (
    <OverviewSection position={4} title="Posts lidos" note={`${posts.length} posts · trecho, formato, data, reações, comentários, reposts e link`}>
      <div className="flex gap-1.5 px-4 pb-2">
        {(Object.keys(SORT_LABELS) as SortMode[]).map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={sortMode === mode}
            className={cn(
              'rounded-full px-3 py-1 text-[12px] font-semibold',
              sortMode === mode ? 'bg-ink text-white' : 'bg-code-bg text-ink-2 hover:bg-hover',
            )}
            onClick={() => setSortMode(mode)}
          >
            {SORT_LABELS[mode]}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr>
              <th scope="col" className={HEAD_CELL_CLASS}>Título (trecho do post)</th>
              <th scope="col" className={HEAD_CELL_CLASS}>Formato</th>
              <th scope="col" className={HEAD_CELL_CLASS}>Data</th>
              <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Reações</th>
              <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Comentários</th>
              <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Reposts</th>
              <th scope="col" className={HEAD_CELL_CLASS}>Link</th>
            </tr>
          </thead>
          <tbody>
            {visiblePosts.map((post) => (
              <PostsTableRow
                key={post.url}
                post={post}
                isOpen={openUrl === post.url}
                onToggle={() => setOpenUrl(openUrl === post.url ? null : post.url)}
              />
            ))}
          </tbody>
        </table>
      </div>
      {posts.length > VISIBLE_POSTS && (
        <button type="button" className="px-4 py-2.5 text-[12.5px] font-semibold text-brand" onClick={() => setShouldShowAll(!shouldShowAll)}>
          {shouldShowAll ? 'ver só os 5 primeiros' : `ver todos os ${posts.length} posts`}
        </button>
      )}
    </OverviewSection>
  )
}
