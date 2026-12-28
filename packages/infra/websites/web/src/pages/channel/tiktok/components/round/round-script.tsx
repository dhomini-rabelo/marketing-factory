import type { ReactNode } from 'react'

type RoundScriptProps = {
  label: string
  isOpen: boolean
  onToggle: () => void
  children: ReactNode
}

export function RoundScript({ label, isOpen, onToggle, children }: RoundScriptProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <button
        type="button"
        aria-expanded={isOpen}
        className="justify-self-start text-[12.5px] font-semibold text-brand hover:underline"
        onClick={onToggle}
      >
        {isOpen ? '▾' : '▸'} {label}
      </button>
      {isOpen && children}
    </div>
  )
}
