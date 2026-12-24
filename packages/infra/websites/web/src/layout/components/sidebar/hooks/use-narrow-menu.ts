import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'

export function useNarrowMenu() {
  const { key } = useLocation()
  const [menu, setMenu] = useState({ isOpen: false, locationKey: key })
  const buttonRef = useRef<HTMLButtonElement>(null)

  if (menu.locationKey !== key) setMenu({ isOpen: false, locationKey: key })

  useEffect(() => {
    if (!menu.isOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setMenu((current) => ({ ...current, isOpen: false }))
      buttonRef.current?.focus()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [menu.isOpen])

  return {
    state: { isOpen: menu.isOpen, buttonRef },
    actions: { toggle: () => setMenu((current) => ({ ...current, isOpen: !current.isOpen })) },
  }
}
