import { SeoContent } from '@/pages/seo/components/seo-content'
import { SeoTabProvider } from '@/pages/seo/components/seo-tab-provider'
import { SeoBlock } from '@/pages/seo/components/seo-tab/seo-block'

export function AdvancedResearchBlock() {
  return (
    <SeoBlock
      id="pesquisa-avancada"
      title="Pesquisa avançada"
      description="Rodada de SEO por concorrente: conteúdo investigado, comparativos e amostra. Escolha a visão geral ou um concorrente."
    >
      <SeoTabProvider>
        <SeoContent />
      </SeoTabProvider>
    </SeoBlock>
  )
}
