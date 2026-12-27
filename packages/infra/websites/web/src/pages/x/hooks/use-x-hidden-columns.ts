import { useEffect, useState, type RefObject } from 'react'

export function useXHiddenColumns(ref: RefObject<HTMLDivElement | null>) {
  const [hasHiddenColumns, setHasHiddenColumns] = useState(false)

  useEffect(() => {
    const table = ref.current?.querySelector('table')
    const scroller = table?.parentElement

    if (!table || !scroller) {
      return
    }

    const measure = () => setHasHiddenColumns(scroller.scrollWidth > scroller.clientWidth)
    measure()

    if (typeof ResizeObserver === 'undefined') {
      return
    }

    const observer = new ResizeObserver(measure)
    observer.observe(scroller)
    observer.observe(table)

    return () => observer.disconnect()
  }, [ref])

  return { state: { hasHiddenColumns }, actions: {} }
}
