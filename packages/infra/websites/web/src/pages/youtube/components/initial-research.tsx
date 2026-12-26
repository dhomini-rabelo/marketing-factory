import { Channel } from '@/api/models/channel-analysis'
import { ChannelAnalysis } from '@/pages/channel/components/channel-analysis'
import { SeoBlock } from '@/pages/seo/components/seo-tab/seo-block'

type InitialResearchProps = {
  projectId: string
}

export function InitialResearch({ projectId }: InitialResearchProps) {
  return (
    <SeoBlock
      id="pesquisa-inicial"
      title="Pesquisa inicial"
      description="A nota do canal YouTube e os achados por concorrente, feitos no começo do projeto."
    >
      <ChannelAnalysis projectId={projectId} channel={Channel.YOUTUBE} embedded />
    </SeoBlock>
  )
}
