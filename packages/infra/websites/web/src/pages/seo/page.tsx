import { Navigate, useLocation, useParams } from 'react-router'
import { PageTitle } from '@/layout/components/common/page-title'
import { SeoPageTabBar } from '@/pages/seo/components/seo-tab/seo-page-tab-bar'
import { SeoTabContent } from '@/pages/seo/components/seo-tab/seo-tab-content'
import { buildSeoPageTabPath, DEFAULT_SEO_PAGE_TAB, findSeoPageTab } from '@/pages/seo/utils/seo-page-tabs'

export function SeoPage() {
  const { projectId = '', tab } = useParams()
  const { search } = useLocation()
  const activeTab = findSeoPageTab(tab)

  if (tab !== undefined && (!activeTab || activeTab.slug === DEFAULT_SEO_PAGE_TAB)) {
    return <Navigate replace to={{ pathname: buildSeoPageTabPath(projectId, DEFAULT_SEO_PAGE_TAB), search }} />
  }

  return (
    <div className="grid content-start">
      <PageTitle channelName="SEO" />
      <SeoPageTabBar />
      <main className="grid content-start gap-9 px-9 pb-12 pt-6">
        <SeoTabContent slug={activeTab?.slug ?? DEFAULT_SEO_PAGE_TAB} projectId={projectId} />
      </main>
    </div>
  )
}
