import { useState, type ReactNode } from 'react'
import { ModalDialog } from '@/layout/components/common/modal-dialog'

type ListDialogButtonProps = {
  label: string
  title: string
  children: ReactNode
}

export function ListDialogButton({ label, title, children }: ListDialogButtonProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button type="button" className="text-left text-[12.5px] font-semibold text-brand hover:underline" onClick={() => setIsOpen(true)}>
        {label}
      </button>
      {isOpen && (
        <ModalDialog title={title} onClose={() => setIsOpen(false)}>
          {children}
        </ModalDialog>
      )}
    </>
  )
}
