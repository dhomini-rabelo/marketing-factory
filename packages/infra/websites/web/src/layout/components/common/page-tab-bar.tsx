import { NavLink, useLocation } from 'react-router'
import { cn } from '@/layout/utils/styles'

type PageTabBarProps = {
  label: string
  tabs: { path: string; label: string }[]
  className?: string
}

function getTabClassName({ isActive }: { isActive: boolean }) {
  return cn(
    'flex items-center gap-2 -mb-px border-b-2 px-3 pb-2.5 pt-1 text-[14px] font-semibold',
    isActive ? 'border-brand text-ink' : 'border-transparent text-ink-3 hover:text-ink-2',
  )
}

export function PageTabBar({ label, tabs, className }: PageTabBarProps) {
  const { search } = useLocation()

  return (
    <nav aria-label={label} className={cn('mx-9 mt-4 flex flex-wrap gap-1.5 border-b border-line', className)}>
      {tabs.map((tab) => (
        <NavLink key={tab.path} to={{ pathname: tab.path, search }} end className={getTabClassName}>
          {tab.label}
        </NavLink>
      ))}
    </nav>
  )
}
