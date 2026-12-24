import { NavLink, useLocation, useParams } from 'react-router'
import { cn } from '@/layout/utils/styles'
import { buildSeoPageTabPath, SEO_PAGE_TABS } from '@/pages/seo/utils/seo-page-tabs'

function getTabClassName({ isActive }: { isActive: boolean }) {
  return cn(
    'flex items-center gap-2 -mb-px border-b-2 px-3 pb-2.5 pt-1 text-[14px] font-semibold',
    isActive ? 'border-brand text-ink' : 'border-transparent text-ink-3 hover:text-ink-2',
  )
}

export function SeoPageTabBar() {
  const { projectId = '' } = useParams()
  const { search } = useLocation()

  return (
    <nav aria-label="Abas de SEO" className="mx-9 mt-4 flex flex-wrap gap-1.5 border-b border-line">
      {SEO_PAGE_TABS.map((tab) => (
        <NavLink
          key={tab.slug}
          to={{ pathname: buildSeoPageTabPath(projectId, tab.slug), search }}
          end
          className={getTabClassName}
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  )
}
