import { useState } from 'react'

const DEFAULT_LIMIT = 5

export function useCappedItems<Item>(items: Item[], limit = DEFAULT_LIMIT) {
  const [isExpanded, setIsExpanded] = useState(false)

  return {
    visibleItems: isExpanded ? items : items.slice(0, limit),
    hiddenCount: Math.max(items.length - limit, 0),
    isExpanded,
    toggle: () => setIsExpanded((current) => !current),
  }
}
