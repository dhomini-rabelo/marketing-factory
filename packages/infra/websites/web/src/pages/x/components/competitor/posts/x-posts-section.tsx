import { cn } from '@/layout/utils/styles'
import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { type XCompetitor, XStage } from '@/api/models/x'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XCompactPost } from '@/pages/x/components/competitor/performance/x-compact-post'
import { XPostCard } from '@/pages/x/components/competitor/posts/x-post-card'
import { useXFocusKey } from '@/pages/x/hooks/use-x-focus-key'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import {
  listXOpenedPosts,
  X_COMPACT_VISIBLE_POSTS,
  X_POSTS_PER_EXPANSION,
  X_VISIBLE_POSTS,
} from '@/pages/x/utils/x-posts'
import { hasXGap } from '@/pages/x/utils/x-missing-reason'

type XPostsSectionProps = {
  competitor: XCompetitor
  isCompact?: boolean
}

export function XPostsSection({ competitor, isCompact = false }: XPostsSectionProps) {
  const { indicators } = useXRound()
  const focusKey = useXFocusKey()
  const [isExpanded, setIsExpanded] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)
  const posts = listXOpenedPosts(competitor, indicators)
  const stage = competitor.stages[XStage.INSIDE]
  const isReasonShown = posts.length === 0 || hasXGap('posts', stage, competitor.limits)
  const pinned = competitor.posts.find((post) => post.isPinned && !post.opened)
  const visibleCount = isCompact ? X_COMPACT_VISIBLE_POSTS : X_VISIBLE_POSTS
  const hidden = posts.slice(visibleCount)
  const isFocusHidden = hidden.some((post) => buildXPostFocusKey(post.url) === focusKey)

  if (isFocusHidden && !isExpanded) {
    setIsExpanded(true)
  }

  function handleShowMore() {
    flushSync(() => setIsExpanded(true))
    const firstOpened = listRef.current?.children[visibleCount] as HTMLElement | undefined
    firstOpened?.focus()
  }

  return (
    <section aria-label="Posts por dentro" className="grid gap-3">
      {posts.length === 0 && isReasonShown && (
        <XReason field="posts" stage={stage} limits={competitor.limits} isCard />
      )}
      {competitor.posts.length > 0 && (
        <div className={cn(X_EMPTY_CARD_CLASS_NAME, 'grid gap-1')}>
          {posts.length > 0 && isReasonShown && (
            <XReason field="posts" stage={stage} limits={competitor.limits} />
          )}
          <p className="text-[12px] text-ink-3">
            Lemos a fundo {posts.length} dos {competitor.posts.length} posts coletados desta conta
          </p>
        </div>
      )}
      {pinned && (
        <div className="grid gap-1.5 rounded-2 bg-card px-3.5 py-3 shadow-1">
          <p className="font-bold">Fixado no perfil, não aberto por dentro</p>
          <XCompactPost post={pinned} />
        </div>
      )}
      {posts.length > 0 && (
        <>
          <ul
            ref={listRef}
            aria-label="Posts abertos"
            className="grid items-start gap-3 md:grid-cols-2"
          >
            {(isExpanded ? posts : posts.slice(0, visibleCount)).map((post) => (
              <XPostCard key={post.url} post={post} limits={competitor.limits} />
            ))}
          </ul>
        </>
      )}
      {!isExpanded && hidden.length > 0 && (
        <button
          type="button"
          onClick={handleShowMore}
          className="justify-self-start font-semibold text-brand underline"
        >
          {isCompact
            ? `Ver os ${posts.length} posts`
            : `ver mais ${Math.min(hidden.length, X_POSTS_PER_EXPANSION)}`}
        </button>
      )}
    </section>
  )
}
