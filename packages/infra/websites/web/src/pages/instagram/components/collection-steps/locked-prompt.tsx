import type { ReactNode } from 'react'

type LockedPromptProps = {
  stepNumber: number
  children: ReactNode
}

export function LockedPrompt({ stepNumber, children }: LockedPromptProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <button
        type="button"
        disabled
        className="cursor-not-allowed rounded-2 bg-line px-4 py-2 text-sm font-bold leading-tight text-ink-3"
      >
        Marque o aviso para copiar o {stepNumber}
      </button>
      <details className="min-w-0 open:basis-full">
        <summary className="cursor-pointer text-[12.5px] font-semibold text-ink-2">Ver detalhes</summary>
        <div className="mt-1.5 grid gap-1.5">{children}</div>
      </details>
    </div>
  )
}
