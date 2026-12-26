import { Channel } from '@/api/models/channel-analysis'
import { ChannelAnalysis } from '@/pages/channel/components/channel-analysis'
import { SeoBlock } from '@/pages/seo/components/seo-tab/seo-block'

type InitialResearchBlockProps = {
  projectId: string
}

export function InitialResearchBlock({ projectId }: InitialResearchBlockProps) {
  return (
    <SeoBlock
      id="pesquisa-inicial"
      title="Pesquisa inicial"
      description="Pesquisa de canais: a nota e a análise do canal Site e preço, feitas no começo do projeto."
    >
      <ChannelAnalysis projectId={projectId} channel={Channel.SITE_PRICING} embedded />
    </SeoBlock>
  )
}
