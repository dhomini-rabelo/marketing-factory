import { useParams } from 'react-router'
import { InitialResearchContent } from '@/pages/channel/tiktok/components/initial-research-content'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { StartScript } from '@/pages/channel/tiktok/components/start/start-script'
import { INITIAL_RESEARCH_ID } from '@/pages/channel/tiktok/utils/page-parts'

type StartContentProps = {
  isNotCollected: boolean
  isScriptOpen: boolean
  onToggleScript: () => void
}

export function StartContent({ isNotCollected, isScriptOpen, onToggleScript }: StartContentProps) {
  const { projectId = '' } = useParams()

  return (
    <>
      <p className="text-sm text-ink-2">Nenhuma pesquisa avançada do TikTok gravada ainda.</p>
      <StartScript isOpen={isScriptOpen} onToggle={onToggleScript} />
      <ResearchSection id={INITIAL_RESEARCH_ID} title="Pesquisa inicial" note="a nota e os achados do canal, como hoje">
        <InitialResearchContent projectId={projectId} isNotCollected={isNotCollected} />
      </ResearchSection>
    </>
  )
}
