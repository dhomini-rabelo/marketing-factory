import { cn } from '@/layout/utils/styles'

type SourceKind = 'web' | 'example'

const MARKS: Record<SourceKind, { label: string; className: string }> = {
  web: { label: 'fonte real', className: 'bg-ink text-card' },
  example: { label: 'exemplo', className: 'bg-accent text-ink' },
}

export function SourceMark({ kind }: { kind: SourceKind }) {
  const { label, className } = MARKS[kind]

  return (
    <span className={cn('inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[10.5px] font-bold', className)}>
      {label}
    </span>
  )
}
