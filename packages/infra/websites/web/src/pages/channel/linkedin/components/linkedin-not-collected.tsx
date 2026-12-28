import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ChannelTitle } from '@/pages/channel/components/channel-title'
import { OriginSeal } from '@/pages/channel/linkedin/components/origin-label'
import { buildEmptyResearchText } from '@/layout/utils/research/build-empty-research-text'

type LinkedinNotCollectedProps = {
  channelName: string
  projectId: string
  statusPanel: ReactNode
}

export function LinkedinNotCollected({ channelName, projectId, statusPanel }: LinkedinNotCollectedProps) {
  return (
    <div className="grid content-start gap-5 px-9 pb-10 pt-7">
      <div>
        <ChannelTitle projectId={projectId} channelName={channelName} titleAddon={<OriginSeal />} />
      </div>
      {statusPanel}
      <p className="text-base text-ink-2">{buildEmptyResearchText('do LinkedIn')}</p>
      <Link
        to={`/projects/${projectId}`}
        className="inline-block rounded-2 bg-card px-3.5 py-2 text-sm font-semibold shadow-1"
      >
        Voltar ao projeto
      </Link>
    </div>
  )
}
