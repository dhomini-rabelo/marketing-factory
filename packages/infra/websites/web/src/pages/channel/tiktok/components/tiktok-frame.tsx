import type { ReactNode } from 'react'
import { ChannelTitle } from '@/pages/channel/components/channel-title'
import { TIKTOK_CHANNEL_NAME } from '@/pages/channel/tiktok/utils/channel-name'

type TiktokFrameProps = {
  projectId: string
  children: ReactNode
}

export function TiktokFrame({ projectId, children }: TiktokFrameProps) {
  return (
    <div className="min-w-0 px-6 pb-16 pt-7 max-xl:[contain:inline-size] max-md:px-3">
      <header className="pb-4 max-md:overflow-x-auto">
        <ChannelTitle projectId={projectId} channelName={TIKTOK_CHANNEL_NAME} />
      </header>
      {children}
    </div>
  )
}
