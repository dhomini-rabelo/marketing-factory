import { Link } from 'react-router'
import { ResearchStatusPanel } from '@/pages/channel/linkedin/components/research-status-panel'

type LinkedinNotCollectedProps = {
  channelName: string
  projectId: string
}

export function LinkedinNotCollected({ channelName, projectId }: LinkedinNotCollectedProps) {
  return (
    <div className="grid content-start gap-3 px-9 pb-10 pt-7">
      <ResearchStatusPanel projectId={projectId} />
      <h1 className="font-brand text-[34px] font-extrabold tracking-[-0.025em]">{channelName}</h1>
      <p className="mt-3 text-base text-ink-2">A pesquisa avançada do LinkedIn ainda não foi coletada.</p>
      <Link
        to={`/projects/${projectId}`}
        className="mt-4 inline-block rounded-2 bg-card px-3.5 py-2 text-sm font-semibold shadow-1"
      >
        Voltar ao projeto
      </Link>
    </div>
  )
}
