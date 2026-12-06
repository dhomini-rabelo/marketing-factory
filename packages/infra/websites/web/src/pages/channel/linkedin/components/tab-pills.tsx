import { cn } from '@/layout/utils/styles'

const MAX_TABS_WITHOUT_SCROLL = 4

export type TabItem = {
  key: string
  label: string
}

type TabPillsProps = {
  label: string
  tabs: TabItem[]
  activeTab: string
  onChange: (tab: string) => void
}

export function TabPills({ label, tabs, activeTab, onChange }: TabPillsProps) {
  const shouldScroll = tabs.length > MAX_TABS_WITHOUT_SCROLL

  return (
    <nav aria-label={label} className={cn('flex gap-1.5', shouldScroll ? 'flex-nowrap overflow-x-auto' : 'flex-wrap')}>
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          aria-pressed={tab.key === activeTab}
          className={cn(
            'inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold shadow-1',
            shouldScroll && 'whitespace-nowrap',
            tab.key === activeTab ? 'bg-ink text-white' : 'bg-card text-ink-2 hover:bg-hover',
          )}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  )
}
