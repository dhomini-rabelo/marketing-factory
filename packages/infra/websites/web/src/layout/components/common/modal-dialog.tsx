import type { ReactNode } from 'react'
import { useDismissOnOutsideClick } from '@/layout/hooks/use-dismiss-on-outside-click'

type ModalDialogProps = {
  title: string
  onClose: () => void
  children: ReactNode
}

export function ModalDialog({ title, onClose, children }: ModalDialogProps) {
  const panelRef = useDismissOnOutsideClick(true, onClose)

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-6">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[calc(100vh-3rem)] w-full max-w-3xl flex-col rounded-3 bg-card shadow-2"
      >
        <header className="flex items-center justify-between gap-3 px-5 py-4">
          <h3 className="text-[15px] font-bold">{title}</h3>
          <button type="button" aria-label="Fechar" className="text-lg font-bold text-ink-3" onClick={onClose}>
            ×
          </button>
        </header>
        <div className="min-h-0 overflow-y-auto px-5 pb-5">{children}</div>
      </div>
    </div>
  )
}
