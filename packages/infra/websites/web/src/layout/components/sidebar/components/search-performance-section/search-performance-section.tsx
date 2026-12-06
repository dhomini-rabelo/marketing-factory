import { NavLink } from 'react-router'
import { getNavItemClassName } from '@/layout/components/sidebar/utils/nav-item-class-names'

type SearchPerformanceSectionProps = {
  projectId: string
}

export function SearchPerformanceSection({ projectId }: SearchPerformanceSectionProps) {
  return (
    <section className="grid content-start gap-px">
      <h6 className="mb-1 px-2 text-xs font-medium text-white/62">Desempenho no Google</h6>
      <NavLink
        to={`/projects/${projectId}/search-performance`}
        className={({ isActive }) => getNavItemClassName(isActive)}
      >
        <span className="grid size-[30px] flex-none place-items-center rounded-full bg-white/14">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="6.8" cy="6.8" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10 10l3.6 3.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M4.8 8.2l1.4-1.6 1.2 1 1.4-2" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </span>
        <span>Site no Google</span>
      </NavLink>
    </section>
  )
}
