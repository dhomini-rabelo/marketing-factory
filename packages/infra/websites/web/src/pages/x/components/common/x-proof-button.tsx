import type { ReactNode } from 'react'

type XProofButtonProps = {
  onClick: () => void
  children: ReactNode
}

export function XProofButton({ onClick, children }: XProofButtonProps) {
  return (
    <button
      type="button"
      className="w-full rounded-1 bg-code-bg px-2.5 py-1.5 text-left [overflow-wrap:anywhere] hover:bg-brand-soft"
      onClick={onClick}
    >
      {children}
    </button>
  )
}
