import { Navigate, useLocation, useParams } from 'react-router'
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
      <div className="grid gap-3 px-9 pt-5">
        <p className="text-[13px] text-ink-3">Redes sociais / SEO</p>
        <h1 className="font-brand text-[34px] font-extrabold leading-none tracking-[-0.03em]">SEO</h1>
      </div>
      <SeoPageTabBar />
      <main className="grid content-start gap-9 px-9 pb-12 pt-6">
        <SeoTabContent slug={activeTab?.slug ?? DEFAULT_SEO_PAGE_TAB} projectId={projectId} />
      </main>
    </div>
  )
}
