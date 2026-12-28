import type { ReactNode } from 'react'
import { Channel } from '@/api/models/channel-analysis'
import { CHANNEL_KEYS } from '@/layout/utils/competitor-analysis/keys'
import { ChannelTitle } from '@/pages/channel/components/channel-title'

const CHANNEL_NAME = CHANNEL_KEYS.find((item) => item.key === Channel.TIKTOK)?.label ?? Channel.TIKTOK

type TiktokFrameProps = {
  projectId: string
  children: ReactNode
}

export function TiktokFrame({ projectId, children }: TiktokFrameProps) {
  return (
    <div className="min-w-0 px-6 pb-16 pt-7 max-xl:[contain:inline-size] max-md:px-3">
      <header className="pb-4 max-md:overflow-x-auto">
        <ChannelTitle projectId={projectId} channelName={CHANNEL_NAME} />
      </header>
      {children}
    </div>
  )
}
