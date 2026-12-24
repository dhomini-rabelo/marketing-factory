import { useEffect, useRef } from 'react'

export function useCenteredItem(currentId: string) {
  const containerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const item = container?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!container || !item) return
    container.scrollLeft = item.offsetLeft - (container.clientWidth - item.offsetWidth) / 2
  }, [currentId])

  return containerRef
}
