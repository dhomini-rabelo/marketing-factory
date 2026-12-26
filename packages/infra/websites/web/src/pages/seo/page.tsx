import { Navigate, useLocation, useParams } from 'react-router'
import { SeoStart } from '@/pages/seo/components/seo-start/seo-start'
import { SeoPageTabBar } from '@/pages/seo/components/seo-tab/seo-page-tab-bar'
import { SeoTabContent } from '@/pages/seo/components/seo-tab/seo-tab-content'
import { useTabStartScroll } from '@/pages/seo/hooks/use-tab-start-scroll'
import { buildSeoPageTabPath, DEFAULT_SEO_PAGE_TAB, findSeoPageTab } from '@/pages/seo/utils/seo-page-tabs'

export function SeoPage() {
  const { projectId = '', tab } = useParams()
  const { search } = useLocation()
  const activeTab = findSeoPageTab(tab)
  const slug = activeTab?.slug ?? DEFAULT_SEO_PAGE_TAB
  const { anchorRef } = useTabStartScroll(slug)

  if (tab !== undefined && (!activeTab || activeTab.slug === DEFAULT_SEO_PAGE_TAB)) {
    return <Navigate replace to={{ pathname: buildSeoPageTabPath(projectId, DEFAULT_SEO_PAGE_TAB), search }} />
  }

  return (
    <div className="grid min-w-0 content-start">
      <div className="grid gap-3 px-9 pt-5">
        <p className="text-[13px] text-ink-3">Redes sociais / SEO</p>
        <h1 className="font-brand text-[34px] font-extrabold leading-none tracking-[-0.03em]">SEO</h1>
      </div>
      <SeoStart />
      <div ref={anchorRef} className="relative top-4" />
      <SeoPageTabBar />
      <main className="grid min-h-[calc(100vh-3rem)] min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-9 px-9 pb-12 pt-6">
        <SeoTabContent slug={slug} projectId={projectId} />
      </main>
    </div>
  )
}
