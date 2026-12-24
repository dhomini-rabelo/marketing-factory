import { useEffect, useRef } from 'react'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'

export function useXFocusTarget<Target extends HTMLElement>(key: string) {
  const ref = useRef<Target>(null)
  const { focusKey, focusRequest } = useXNavigation()
  const isTarget = focusKey === key

  useEffect(() => {
    const element = ref.current

    if (!isTarget || !element) {
      return
    }

    for (let node: HTMLElement | null = element; node; node = node.parentElement) {
      if (node instanceof HTMLDetailsElement) {
        node.open = true
      }
    }

    if (!element.hasAttribute('tabindex')) {
      element.setAttribute('tabindex', '-1')
    }

    element.scrollIntoView?.({ block: 'center' })
    element.focus({ preventScroll: true })
  }, [isTarget, focusRequest])

  return { ref, isTarget }
}
