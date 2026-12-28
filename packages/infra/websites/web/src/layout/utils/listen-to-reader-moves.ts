const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Tab'])

export function listenToReaderMoves(onMove: () => void) {
  const onScrollKey = (event: KeyboardEvent) => {
    if (SCROLL_KEYS.has(event.key)) onMove()
  }
  const onScrollbar = (event: PointerEvent) => {
    if (event.target === document.documentElement) onMove()
  }
  const onPlainHashLink = (event: MouseEvent) => {
    if (!event.defaultPrevented && (event.target as Element).closest?.('a[href^="#"]')) onMove()
  }

  window.addEventListener('wheel', onMove, { passive: true })
  window.addEventListener('touchmove', onMove, { passive: true })
  window.addEventListener('keydown', onScrollKey)
  window.addEventListener('pointerdown', onScrollbar)
  window.addEventListener('click', onPlainHashLink)

  return () => {
    window.removeEventListener('wheel', onMove)
    window.removeEventListener('touchmove', onMove)
    window.removeEventListener('keydown', onScrollKey)
    window.removeEventListener('pointerdown', onScrollbar)
    window.removeEventListener('click', onPlainHashLink)
  }
}
