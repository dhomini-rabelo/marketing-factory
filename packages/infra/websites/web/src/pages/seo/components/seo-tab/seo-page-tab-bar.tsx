import { useParams } from 'react-router'
import { PageTabBar } from '@/layout/components/common/page-tab-bar'
import { SeoRoundDate } from '@/pages/seo/components/seo-tab/seo-round-date'
import { buildSeoPageTabPath, SEO_PAGE_TABS } from '@/pages/seo/utils/seo-page-tabs'

export function SeoPageTabBar() {
  const { projectId = '' } = useParams()
  const tabs = SEO_PAGE_TABS.map((tab) => ({ path: buildSeoPageTabPath(projectId, tab.slug), label: tab.label }))

  return <PageTabBar label="Abas de SEO" tabs={tabs} variant="sticky" trailing={<SeoRoundDate />} />
}
