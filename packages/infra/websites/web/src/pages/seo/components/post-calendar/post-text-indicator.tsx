import { cn } from '@/layout/utils/styles'

type PostTextIndicatorProps = {
  hasText: boolean
}

export function PostTextIndicator({ hasText }: PostTextIndicatorProps) {
  return (
    <span
      className={cn(
        'w-fit flex-none whitespace-nowrap rounded-full px-2 py-[2px] text-[11.5px] font-bold',
        hasText ? 'bg-brand-soft text-brand-deep' : 'bg-bg text-ink-3',
      )}
    >
      {hasText ? 'com texto' : 'sem texto'}
    </span>
  )
}
