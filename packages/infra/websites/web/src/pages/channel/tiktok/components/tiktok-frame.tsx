import type { ReactNode } from 'react'
import { Channel, type ChannelAnalysis } from '@/api/models/channel-analysis'
import type { Competitor } from '@/api/models/competitor'
import { CHANNEL_KEYS } from '@/layout/utils/competitor-analysis/keys'
import { ChannelHeader } from '@/pages/channel/components/channel-header'
import { ChannelTitle } from '@/pages/channel/components/channel-title'
import { TopNav, type NavItem } from '@/pages/channel/tiktok/components/top-nav'
import { groupFindingsByAspect } from '@/pages/channel/utils/group-findings-by-aspect'

const CHANNEL_NAME = CHANNEL_KEYS.find((item) => item.key === Channel.TIKTOK)?.label ?? Channel.TIKTOK

type TiktokFrameProps = {
  projectId: string
  analysis: ChannelAnalysis | undefined
  competitors: Competitor[]
  items: NavItem[]
  status?: ReactNode
  children: ReactNode
}

export function TiktokFrame({ projectId, analysis, competitors, items, status, children }: TiktokFrameProps) {
  return (
    <div className="min-w-0 px-6 pb-16 pt-7 max-xl:[contain:inline-size] max-md:relative max-md:z-30 max-md:-ml-[248px] max-md:min-h-screen max-md:w-screen max-md:bg-bg max-md:px-3">
      <div className="pb-4 max-md:overflow-x-auto">
        {analysis ? (
          <ChannelHeader
            projectId={projectId}
            channelName={CHANNEL_NAME}
            collectedAt={analysis.collectedAt}
            findingsByAspect={groupFindingsByAspect(analysis.findings, competitors)}
          />
        ) : (
          <header>
            <ChannelTitle projectId={projectId} channelName={CHANNEL_NAME} />
          </header>
        )}
      </div>
      {items.length > 0 && <TopNav items={items}>{status}</TopNav>}
      <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-8 pt-5 md:max-xl:[&_table]:table-auto md:max-lg:[&_.grid-cols-2]:grid-cols-1">
        {children}
      </div>
    </div>
  )
}
