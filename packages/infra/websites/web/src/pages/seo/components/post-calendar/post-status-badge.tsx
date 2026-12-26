import { cn } from '@/layout/utils/styles'

type PostStatusBadgeProps = {
  isGenerated: boolean
  className?: string
}

const STATUS_BADGES = {
  generated: { label: 'gerado', className: 'bg-support-soft text-support' },
  pending: { label: 'não gerado', className: 'bg-bg text-ink-3' },
}

export function PostStatusBadge({ isGenerated, className }: PostStatusBadgeProps) {
  const badge = isGenerated ? STATUS_BADGES.generated : STATUS_BADGES.pending

  return (
    <span
      className={cn(
        'w-fit flex-none whitespace-nowrap rounded-full px-2 py-[2px] text-[11.5px] font-bold',
        badge.className,
        className,
      )}
    >
      {badge.label}
    </span>
  )
}
