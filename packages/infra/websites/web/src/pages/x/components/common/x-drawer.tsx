import { type KeyboardEvent, type ReactNode, useEffect, useRef } from 'react'

type XDrawerProps = {
  title: string
  onClose: () => void
  children: ReactNode
}

const FOCUSABLE = 'a[href], button:not([disabled]), summary, select, input, [tabindex="0"]'

export function XDrawer({ title, onClose, children }: XDrawerProps) {
  const panelRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const opener = document.activeElement
    closeRef.current?.focus()

    return () => {
      if (opener instanceof HTMLElement) {
        opener.focus()
      }
    }
  }, [])

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      onClose()
      return
    }

    if (event.key !== 'Tab') {
      return
    }

    const items = [...(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])]
    const edge = event.shiftKey ? items[0] : items.at(-1)

    if (document.activeElement === edge || document.activeElement === panelRef.current) {
      event.preventDefault()
      const target = event.shiftKey ? items.at(-1) : items[0]
      target?.focus()
    }
  }

  return (
    <div className="fixed inset-0 z-40" onKeyDown={handleKeyDown}>
      <div aria-hidden="true" className="absolute inset-0 bg-ink/20" onClick={onClose} />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="absolute inset-y-0 right-0 w-[min(420px,100%)] overflow-y-auto bg-card p-4 shadow-2"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 className="text-base font-bold">{title}</h2>
          <button
            ref={closeRef}
            type="button"
            className="rounded-1 px-2 py-1 text-sm font-semibold shadow-1"
            onClick={onClose}
          >
            Fechar
          </button>
        </div>
        {children}
      </aside>
    </div>
  )
}
