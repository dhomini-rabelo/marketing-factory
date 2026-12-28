import { useParams } from 'react-router'
import type { Channel } from '@/api/models/channel-analysis'
import { PageTabBar } from '@/layout/components/common/page-tab-bar'
import { buildResearchPageTabPath, RESEARCH_PAGE_TABS } from '@/layout/utils/research/research-page-tabs'

type ResearchTabBarProps = {
  channel: Channel
  channelName: string
  className?: string
}

export function ResearchTabBar({ channel, channelName, className }: ResearchTabBarProps) {
  const { projectId = '' } = useParams()
  const tabs = RESEARCH_PAGE_TABS.map(({ slug, label }) => ({
    path: buildResearchPageTabPath({ projectId, channel, slug }),
    label,
  }))

  return <PageTabBar label={`Abas do ${channelName}`} tabs={tabs} className={className} />
}
