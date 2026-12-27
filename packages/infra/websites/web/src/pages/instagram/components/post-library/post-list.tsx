import { useState } from 'react'
import type { InstagramLibraryPost } from '@/api/models/instagram'
import { PostRow } from '@/pages/instagram/components/post-library/post-row'

type PostListProps = {
  posts: InstagramLibraryPost[]
  previewCount: number
  revealLabel: string
}

export function PostList({ posts, previewCount, revealLabel }: PostListProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const visible = isExpanded ? posts : posts.slice(0, previewCount)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)]">
      <ul className="grid grid-cols-[minmax(0,1fr)]">
        {visible.map((post) => (
          <PostRow key={post.code} post={post} />
        ))}
      </ul>
      {posts.length > previewCount && (
        <button
          type="button"
          aria-expanded={isExpanded}
          className="justify-self-start pt-1.5 text-[12.5px] font-semibold text-brand"
          onClick={() => setIsExpanded((current) => !current)}
        >
          {isExpanded ? 'mostrar menos' : revealLabel}
        </button>
      )}
    </div>
  )
}
