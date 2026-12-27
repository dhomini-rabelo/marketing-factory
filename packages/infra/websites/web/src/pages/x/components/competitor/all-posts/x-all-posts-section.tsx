import { useState } from 'react'
import { type XCompetitor, XStage } from '@/api/models/x'
import { cn } from '@/layout/utils/styles'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XAllPostRow } from '@/pages/x/components/competitor/all-posts/x-all-post-row'
import { X_ALL_POSTS_COLUMNS_CLASS_NAME } from '@/pages/x/components/competitor/all-posts/x-all-posts-class-names'
import { XAllPostsFilters } from '@/pages/x/components/competitor/all-posts/x-all-posts-filters'
import {
  X_TABLE_CLASS_NAME,
  X_TABLE_HEADER_CLASS_NAME,
  X_EMPTY_CARD_CLASS_NAME,
} from '@/pages/x/components/competitor/x-table-class-names'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXFocusKey } from '@/pages/x/hooks/use-x-focus-key'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import {
  filterXPosts,
  orderXPosts,
  X_EMPTY_POST_SELECTION,
  X_VISIBLE_ROWS,
  XPostOrder,
} from '@/pages/x/utils/x-all-posts'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { hasXGap } from '@/pages/x/utils/x-missing-reason'
import { explainXMissingNormal } from '@/pages/x/utils/x-posts'

type XAllPostsSectionProps = {
  competitor: XCompetitor
}

export function XAllPostsSection({ competitor }: XAllPostsSectionProps) {
  const { indicators } = useXRound()
  const focusKey = useXFocusKey()
  const { focusRequest } = useXNavigation()
  const [selection, setSelection] = useState(X_EMPTY_POST_SELECTION)
  const [order, setOrder] = useState(XPostOrder.HIGHEST_MULTIPLE)
  const [isExpanded, setIsExpanded] = useState(false)
  const [handledRequest, setHandledRequest] = useState<number | null>(null)
  const posts = orderXPosts(
    filterXPosts(competitor.posts, selection),
    order,
    indicators?.posts ?? [],
  )
  const shown = isExpanded ? posts : posts.slice(0, X_VISIBLE_ROWS)
  const stage = competitor.stages[XStage.INSIDE]
  const isReasonShown =
    competitor.posts.length === 0 || hasXGap('posts', stage, competitor.limits)
  const missingNormal = explainXMissingNormal(competitor, indicators)

  if (handledRequest !== focusRequest) {
    setHandledRequest(focusRequest)
    const isTarget = competitor.posts.some(
      (post) => buildXPostFocusKey(post.url) === focusKey,
    )

    if (isTarget) {
      setSelection(X_EMPTY_POST_SELECTION)
      setIsExpanded(true)
    }
  }

  return (
    <section aria-label="Todos os posts" className="grid gap-3">
      <h3 className="text-base font-bold">Todos os posts</h3>
      {isReasonShown && (
        <XReason
          field="posts"
          stage={stage}
          limits={competitor.limits}
          isCard={competitor.posts.length === 0}
        />
      )}
      {competitor.posts.length > 0 && (
        <XAllPostsFilters
          posts={competitor.posts}
          selection={selection}
          order={order}
          onSelectionChange={setSelection}
          onOrderChange={setOrder}
        />
      )}
      {competitor.posts.length > 0 && posts.length === 0 && (
        <p className={X_EMPTY_CARD_CLASS_NAME}>
          Nenhum post com esses filtros{' '}
          <button
            type="button"
            onClick={() => setSelection(X_EMPTY_POST_SELECTION)}
            className="font-semibold text-brand underline"
          >
            limpar filtros
          </button>
        </p>
      )}
      {posts.length > 0 && missingNormal && (
        <p className="text-sm text-ink-2">{missingNormal}</p>
      )}
      {posts.length > 0 && (
        <div className={X_TABLE_CLASS_NAME}>
          <div
            aria-hidden
            className={cn(
              X_TABLE_HEADER_CLASS_NAME,
              X_ALL_POSTS_COLUMNS_CLASS_NAME,
              'pr-6 pl-7',
            )}
          >
            <span>×</span>
            <span>Texto</span>
            <span>Formato</span>
            <span>Tema</span>
            <span>Abertura</span>
          </div>
          <ul aria-label="Posts">
            {shown.map((post) => (
              <XAllPostRow key={post.url} competitor={competitor} post={post} />
            ))}
          </ul>
        </div>
      )}
      {posts.length > shown.length && (
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          className="justify-self-start font-semibold text-brand underline"
        >
          Ver todos os {posts.length}
        </button>
      )}
    </section>
  )
}
