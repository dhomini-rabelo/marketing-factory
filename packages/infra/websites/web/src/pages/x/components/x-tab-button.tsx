import { XMissingReason } from '@/api/models/x'
import { cn } from '@/layout/utils/styles'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { isSameXTab, type XTab } from '@/pages/x/utils/x-tab'

type XTabButtonProps = {
  tab: XTab
  label: string
  missingReason?: XMissingReason | null
}

const DOTS: Record<XMissingReason, { className: string; text: string }> = {
  [XMissingReason.NOT_SAVED]: { className: 'bg-[#b5b5b2]', text: 'ainda não coletado' },
  [XMissingReason.PARTIAL]: { className: 'bg-attention', text: 'parcial' },
}

export function XTabButton({ tab, label, missingReason }: XTabButtonProps) {
  const navigation = useXNavigation()
  const isActive = isSameXTab(navigation.tab, tab)
  const dot = missingReason ? DOTS[missingReason] : null

  return (
    <button
      type="button"
      aria-pressed={isActive}
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold shadow-1',
        isActive ? 'bg-ink text-white' : 'bg-card text-ink-2 hover:bg-hover',
      )}
      onClick={() => navigation.openTab(tab)}
    >
      {label}
      {dot && (
        <>
          <span aria-hidden="true" className={cn('size-2 rounded-full', dot.className)} />
          <span className="sr-only">, {dot.text}</span>
        </>
      )}
    </button>
  )
}
