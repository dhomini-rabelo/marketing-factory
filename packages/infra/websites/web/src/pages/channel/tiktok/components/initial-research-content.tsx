import { Link } from 'react-router'
import { Channel } from '@/api/models/channel-analysis'
import { ChannelAnalysis } from '@/pages/channel/components/channel-analysis'

type InitialResearchContentProps = {
  projectId: string
  isNotCollected: boolean
}

export function InitialResearchContent({ projectId, isNotCollected }: InitialResearchContentProps) {
  if (!isNotCollected) {
    return <ChannelAnalysis projectId={projectId} channel={Channel.TIKTOK} hideHeader />
  }

  return (
    <div className="grid justify-items-start gap-3">
      <p className="text-sm text-ink-2">Este canal ainda não foi coletado.</p>
      <Link to={`/projects/${projectId}`} className="rounded-2 bg-card px-3.5 py-2 text-sm font-semibold shadow-1">
        Voltar ao projeto
      </Link>
    </div>
  )
}
