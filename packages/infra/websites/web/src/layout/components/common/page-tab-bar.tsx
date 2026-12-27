import type { ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router'
import { cn } from '@/layout/utils/styles'

type PageTabBarVariant = 'inline' | 'sticky'

type PageTabBarProps = {
  label: string
  tabs: { path: string; label: string }[]
  variant?: PageTabBarVariant
  trailing?: ReactNode
  className?: string
}

const VARIANT_CLASS_NAMES: Record<PageTabBarVariant, { bar: string; nav: string; tab: string; activeTab: string; idleTab: string }> = {
  inline: {
    bar: 'mx-9 mt-4 border-b border-line',
    nav: 'flex flex-wrap gap-1.5',
    tab: 'flex items-center gap-2 -mb-px border-b-2 px-3 pb-2.5 pt-1 text-[14px] font-semibold',
    activeTab: 'border-brand text-ink',
    idleTab: 'border-transparent text-ink-3 hover:text-ink-2',
  },
  sticky: {
    bar: 'sticky top-0 z-20 mt-4 flex h-12 items-stretch justify-between gap-3 border-b border-line bg-bg px-6 shadow-1',
    nav: 'flex min-w-0 items-stretch overflow-x-auto',
    tab: 'flex items-center whitespace-nowrap border-y-[3px] border-t-transparent px-3 text-[13px] font-semibold',
    activeTab: 'border-b-brand text-ink',
    idleTab: 'border-b-transparent text-ink-3 hover:text-ink',
  },
}

export function PageTabBar({ label, tabs, variant = 'inline', trailing, className }: PageTabBarProps) {
  const { search } = useLocation()
  const classNames = VARIANT_CLASS_NAMES[variant]

  return (
    <div className={cn(classNames.bar, className)}>
      <nav aria-label={label} className={classNames.nav}>
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={{ pathname: tab.path, search }}
            end
            className={({ isActive }) => cn(classNames.tab, isActive ? classNames.activeTab : classNames.idleTab)}
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>
      {trailing}
    </div>
  )
}
