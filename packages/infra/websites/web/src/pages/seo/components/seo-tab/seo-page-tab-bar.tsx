import { NavLink, useLocation, useParams } from 'react-router'
import { cn } from '@/layout/utils/styles'
import { SeoRoundDate } from '@/pages/seo/components/seo-tab/seo-round-date'
import { buildSeoPageTabPath, SEO_PAGE_TABS } from '@/pages/seo/utils/seo-page-tabs'

function getTabClassName({ isActive }: { isActive: boolean }) {
  return cn(
    'flex items-center whitespace-nowrap border-y-[3px] border-t-transparent px-3 text-[13px] font-semibold',
    isActive ? 'border-b-brand text-ink' : 'border-b-transparent text-ink-3 hover:text-ink',
  )
}

export function SeoPageTabBar() {
  const { projectId = '' } = useParams()
  const { search } = useLocation()

  return (
    <div className="sticky top-0 z-20 mt-4 flex h-12 items-stretch justify-between gap-3 border-b border-line bg-bg px-6 shadow-1">
      <nav aria-label="Abas de SEO" className="flex min-w-0 items-stretch overflow-x-auto">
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
      <SeoRoundDate />
    </div>
  )
}
