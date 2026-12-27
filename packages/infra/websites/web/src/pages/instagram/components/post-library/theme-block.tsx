import { useState } from 'react'
import type { InstagramTopic } from '@/api/models/instagram'
import { PostList } from '@/pages/instagram/components/post-library/post-list'
import { ThemeNotes } from '@/pages/instagram/components/post-library/theme-notes'
import { ThemeWithoutPosts } from '@/pages/instagram/components/post-library/theme-without-posts'
import { usePostLibrary } from '@/pages/instagram/contexts/post-library-context'
import { describeThemeSummary, listThemePosts } from '@/pages/instagram/utils/theme-summary'
import { TOPIC_LABELS } from '@/pages/instagram/utils/topic-labels'

const PREVIEW_COUNT = 5

type ThemeBlockProps = {
  topic: InstagramTopic
  startsOpen: boolean
}

export function ThemeBlock({ topic, startsOpen }: ThemeBlockProps) {
  const { library } = usePostLibrary()
  const [view, setView] = useState({ isOpen: startsOpen, showsAll: false })
  const posts = listThemePosts({ posts: library.posts, topic })
  const summary = library.topics.find((entry) => entry.topic === topic)

  if (!summary) return null
  if (posts.length === 0) return <ThemeWithoutPosts summary={summary} />

  return (
    <li className="grid grid-cols-[minmax(0,1fr)] rounded-3 bg-card px-3.5 shadow-1">
      <div className="flex flex-wrap items-baseline gap-x-3 py-2.5">
        <button
          type="button"
          aria-expanded={view.isOpen}
          className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2.5 text-left max-md:basis-full"
          onClick={() => setView((current) => ({ ...current, isOpen: !current.isOpen }))}
        >
          <span aria-hidden="true" className="text-brand">
            {view.isOpen ? '▾' : '▸'}
          </span>
          <span className="text-[14.5px] font-extrabold">{TOPIC_LABELS[topic]}</span>
          <span className="text-[12px] text-ink-3">{describeThemeSummary({ summary, posts })}</span>
        </button>
        {!view.isOpen && (
          <button
            type="button"
            className="text-[12.5px] font-semibold text-brand"
            onClick={() => setView({ isOpen: true, showsAll: true })}
          >
            Ver todos
          </button>
        )}
      </div>
      {view.isOpen && (
        <div className="grid grid-cols-[minmax(0,1fr)] border-t border-line pb-2.5">
          <ThemeNotes summary={summary} posts={posts} />
          <PostList
            posts={posts}
            previewCount={view.showsAll ? posts.length : PREVIEW_COUNT}
            revealLabel={`Ver todos os ${posts.length} posts`}
          />
        </div>
      )}
    </li>
  )
}
