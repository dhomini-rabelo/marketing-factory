import { cn } from '@/layout/utils/styles'

type TopicFilterButtonProps = {
  label: string
  isPressed: boolean
  onClick: () => void
}

export function TopicFilterButton({ label, isPressed, onClick }: TopicFilterButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isPressed}
      className={cn(
        'rounded-full border px-3 py-1 text-[12px] font-semibold',
        isPressed ? 'border-brand bg-brand text-card' : 'border-line text-brand hover:border-brand',
      )}
      onClick={onClick}
    >
      {label}
    </button>
  )
}
