import { Channel } from '@/api/models/channel-analysis'
import { ChannelAnalysis } from '@/pages/channel/components/channel-analysis'
import { SeoContent } from '@/pages/seo/components/seo-content'
import { SeoTabProvider } from '@/pages/seo/components/seo-tab-provider'
import { SeoBlock } from '@/pages/seo/components/seo-tab/seo-block'
import { COMPETITORS_RESEARCH_ANCHOR } from '@/pages/seo/utils/seo-tab-sections'

type ResearchBlockProps = {
  projectId: string
}

export function ResearchBlock({ projectId }: ResearchBlockProps) {
  return (
    <SeoBlock
      id={COMPETITORS_RESEARCH_ANCHOR}
      step="3"
      title="Pesquisa inicial e avançada"
      description="Pesquisa inicial = pesquisa de canais (nota do canal Site e preço). Pesquisa avançada = rodada de SEO por concorrente (conteúdo investigado, comparativos e amostra)."
    >
      <article className="grid content-start gap-3">
        <h3 className="text-[15px] font-bold">Pesquisa inicial (pesquisa de canais)</h3>
        <ChannelAnalysis projectId={projectId} channel={Channel.SITE_PRICING} />
      </article>
      <article className="grid content-start gap-3">
        <h3 className="text-[15px] font-bold">Pesquisa avançada (rodada de SEO por concorrente)</h3>
        <SeoTabProvider>
          <SeoContent />
        </SeoTabProvider>
      </article>
    </SeoBlock>
  )
}
