import type { ReactNode } from 'react'
import { useCurrentChapter } from '@/layout/hooks/use-current-chapter'
import { scrollToSection } from '@/layout/utils/scroll-to-section'
import { cn } from '@/layout/utils/styles'

export type NavItem = { id: string; label: string }

type TopNavProps = {
  items: NavItem[]
  children: ReactNode
}

export function TopNav({ items, children }: TopNavProps) {
  const { state } = useCurrentChapter(items.map((item) => item.id))

  return (
    <div className="sticky top-0 z-20 -mx-6 flex h-12 items-stretch justify-between gap-3 border-b border-line bg-bg px-6 shadow-1 max-xl:h-auto max-xl:flex-col max-xl:gap-0 max-md:-mx-3 max-md:px-3">
      <nav aria-label="Partes da pesquisa" className="flex items-stretch max-xl:h-11 max-xl:overflow-x-auto md:max-lg:-mx-4 md:max-lg:justify-between">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={item.id === state.currentId ? 'true' : undefined}
            className={cn(
              'whitespace-nowrap border-b-[3px] border-t-[3px] border-t-transparent px-2 text-[12.5px] font-semibold md:max-lg:px-0 md:max-lg:text-[12px]',
              item.id === state.currentId ? 'border-b-brand text-ink' : 'border-b-transparent text-ink-3 hover:text-ink',
            )}
            onClick={() => scrollToSection(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <div className="flex items-center gap-2.5 whitespace-nowrap text-[12.5px] max-xl:overflow-x-auto max-xl:py-1.5">{children}</div>
    </div>
  )
}
