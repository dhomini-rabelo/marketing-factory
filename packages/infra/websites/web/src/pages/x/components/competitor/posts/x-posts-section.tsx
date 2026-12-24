import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { type XCompetitor, XStage } from '@/api/models/x'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XSeal } from '@/pages/x/components/common/x-seal'
import { XPostCard } from '@/pages/x/components/competitor/posts/x-post-card'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import {
  listXOpenedPosts,
  X_POSTS_PER_EXPANSION,
  X_VISIBLE_POSTS,
} from '@/pages/x/utils/x-posts'
import { hasXGap } from '@/pages/x/utils/x-missing-reason'

type XPostsSectionProps = {
  competitor: XCompetitor
}

export function XPostsSection({ competitor }: XPostsSectionProps) {
  const { indicators } = useXRound()
  const { focusKey } = useXNavigation()
  const [isExpanded, setIsExpanded] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)
  const posts = listXOpenedPosts(competitor, indicators)
  const stage = competitor.stages[XStage.INSIDE]
  const isReasonShown = posts.length === 0 || hasXGap('posts', stage, competitor.limits)
  const hidden = posts.slice(X_VISIBLE_POSTS)
  const isFocusHidden = hidden.some((post) => buildXPostFocusKey(post.url) === focusKey)

  if (isFocusHidden && !isExpanded) {
    setIsExpanded(true)
  }

  function handleShowMore() {
    flushSync(() => setIsExpanded(true))
    const firstOpened = listRef.current?.children[X_VISIBLE_POSTS] as HTMLElement | undefined
    firstOpened?.focus()
  }

  return (
    <section aria-label="Posts por dentro" className="grid gap-3">
      <h3 className="text-base font-bold">Posts por dentro</h3>
      {isReasonShown && <XReason field="posts" stage={stage} limits={competitor.limits} />}
      {posts.length > 0 && (
        <>
          <p>
            <XSeal kind="reading" />
          </p>
          <ul
            ref={listRef}
            aria-label="Posts abertos"
            className="grid items-start gap-3 md:grid-cols-2"
          >
            {(isExpanded ? posts : posts.slice(0, X_VISIBLE_POSTS)).map((post) => (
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
          ver mais {Math.min(hidden.length, X_POSTS_PER_EXPANSION)}
        </button>
      )}
    </section>
  )
}
