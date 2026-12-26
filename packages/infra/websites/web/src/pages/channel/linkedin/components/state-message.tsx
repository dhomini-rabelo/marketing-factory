import { cn } from '@/layout/utils/styles'

type StateMessageProps = {
  state: string
  tone: 'attention' | 'neutral'
  children: string
}

export function StateMessage({ state, tone, children }: StateMessageProps) {
  return (
    <p
      data-estado={state}
      className={cn(
        'mx-5 mb-4 mt-1 rounded-2 border border-dashed px-3.5 py-2.5 text-[13px]',
        tone === 'attention' ? 'border-[#d9b36a] bg-[#fffaf1] text-attention' : 'border-line bg-page text-ink-3 italic',
      )}
    >
      {children}
    </p>
  )
}
