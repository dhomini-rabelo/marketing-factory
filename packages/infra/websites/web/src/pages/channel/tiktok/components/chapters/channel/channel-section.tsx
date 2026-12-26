import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { InitialResearchContent } from '@/pages/channel/tiktok/components/initial-research-content'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { INITIAL_RESEARCH_ID } from '@/pages/channel/tiktok/utils/page-parts'

export function ChannelSection() {
  const { projectId, isNotCollected } = useTiktokRound()

  return (
    <ResearchSection id={TiktokChapterId.CHANNEL} title="Canal">
      <div id={INITIAL_RESEARCH_ID} className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-3 pt-2 max-xl:scroll-mt-24">
        <h3 className="border-b border-line pb-1 font-brand text-[18px] font-extrabold">Pesquisa inicial</h3>
        <InitialResearchContent projectId={projectId} isNotCollected={isNotCollected} />
      </div>
    </ResearchSection>
  )
}
