import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useXFocusKey } from '@/pages/x/hooks/use-x-focus-key'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { X_COMPACT_VISIBLE_POSTS } from '@/pages/x/utils/x-posts'

export function useXCappedPosts<Item>(
  items: Item[],
  getUrl: (item: Item) => string,
  isCapped: boolean,
  cappedCount = X_COMPACT_VISIBLE_POSTS,
) {
  const focusKey = useXFocusKey()
  const [isExpanded, setIsExpanded] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const visibleCount = isCapped ? cappedCount : items.length
  const hidden = items.slice(visibleCount)
  const isFocusHidden = hidden.some((item) => buildXPostFocusKey(getUrl(item)) === focusKey)

  if (isFocusHidden && !isExpanded) {
    setIsExpanded(true)
  }

  function showAll() {
    flushSync(() => setIsExpanded(true))
    ref.current?.querySelectorAll<HTMLElement>('[data-capped-post]')[visibleCount]?.focus()
  }

  return {
    ref,
    state: {
      visibleItems: isExpanded ? items : items.slice(0, visibleCount),
      isCollapsed: !isExpanded && hidden.length > 0,
    },
    actions: { showAll },
  }
}
