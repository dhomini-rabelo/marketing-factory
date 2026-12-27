import { PostList } from '@/pages/instagram/components/post-library/post-list'
import { SectionPart } from '@/pages/instagram/components/section-part'
import { usePostLibrary } from '@/pages/instagram/contexts/post-library-context'
import { formatAmount } from '@/pages/instagram/utils/format'
import {
  filterPosts,
  hasSortValue,
  type PostSelection,
  SORT_LABELS,
  sortPosts,
} from '@/pages/instagram/utils/post-filters'
import { describeMissingTimesNormal } from '@/pages/instagram/utils/post-labels'

const PREVIEW_COUNT = 10

type FilteredPostsProps = {
  selection: PostSelection
}

export function FilteredPosts({ selection }: FilteredPostsProps) {
  const { library } = usePostLibrary()
  const { filters, sort, postCodes } = selection
  const posts = sortPosts(filterPosts({ posts: library.posts, filters, postCodes }), sort)
  const count = formatAmount({ value: posts.length, singular: 'post', plural: 'posts' })
  const missingTimesNormal = describeMissingTimesNormal(posts)
  const hasAnySortValue = posts.some((post) => hasSortValue(post, sort))
  const missingRule = hasAnySortValue
    ? 'sem o número, vai para o fim'
    : 'nenhum destes posts tem esse número'
  const isEmpty = posts.length === 0

  return (
    <SectionPart
      title={`${count} com este filtro`}
      note={isEmpty ? undefined : `ordem: ${SORT_LABELS[sort]}; ${missingRule}`}
    >
      {missingTimesNormal && <p className="text-[12px] text-ink-3">{missingTimesNormal}</p>}
      {isEmpty ? (
        <p className="text-[13px] text-ink-3">Nenhum post do acervo atende a este filtro.</p>
      ) : (
        <div className="rounded-3 bg-card px-3.5 py-1 pb-2.5 shadow-1">
          <PostList
            posts={posts}
            previewCount={PREVIEW_COUNT}
            revealLabel={`Ver os ${posts.length} posts`}
          />
        </div>
      )}
    </SectionPart>
  )
}
