import { useRef, type ReactNode } from 'react'
import { useXHiddenColumns } from '@/pages/x/hooks/use-x-hidden-columns'

export function XTableCard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const {
    state: { hasHiddenColumns },
  } = useXHiddenColumns(ref)

  return (
    <div
      ref={ref}
      className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5 rounded-3 bg-card p-3 shadow-1"
    >
      {hasHiddenColumns && (
        <p className="text-[11px] font-bold text-brand">
          Role a tabela para o lado para ver o resto →
        </p>
      )}
      {children}
    </div>
  )
}
