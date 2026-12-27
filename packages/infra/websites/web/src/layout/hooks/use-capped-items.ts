import { useState } from 'react'

const DEFAULT_LIMIT = 5

export function useCappedItems<Item>(items: Item[], limit = DEFAULT_LIMIT) {
  const [isExpanded, setIsExpanded] = useState(false)

  return {
    state: {
      visibleItems: isExpanded ? items : items.slice(0, limit),
      hiddenCount: Math.max(items.length - limit, 0),
      isExpanded,
    },
    actions: { toggle: () => setIsExpanded((current) => !current) },
  }
}
