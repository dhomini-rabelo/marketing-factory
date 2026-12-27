import type { YoutubeCollection } from '@/api/models/youtube-collection'
import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepCard } from '@/layout/components/research/research-step-card'
import { CollectionSummary } from '@/pages/youtube/components/advanced-research/research-prompts/collection-summary'
import type { YoutubeResearchStatus } from '@/pages/youtube/utils/build-youtube-research-status'

type CollectionStepProps = {
  status: YoutubeResearchStatus
  collection: YoutubeCollection | null
  promptText: string
}

export function CollectionStep({ status, collection, promptText }: CollectionStepProps) {
  const isNextStep = status.nextStep === 'collection'
  const isUnrecorded = !collection && status.collectionState !== 'not-done'
  const missingNames = collection ? status.missingFromCollection : status.missingFromResearch

  return (
    <ResearchStepCard title="Passo 1 · Coletar no YouTube" state={status.collectionState} isNextStep={isNextStep}>
      <p className="text-[13px] text-ink-2">
        Cole no Claude Code, aberto na raiz do repositório. Ele monta as buscas, mostra tudo e só começa quando você
        responder continuar.
      </p>
      {collection && <CollectionSummary collection={collection} />}
      {isUnrecorded && (
        <p className="text-[13px] text-ink-2">A pesquisa gravada não tem coleta registrada neste app.</p>
      )}
      {missingNames.length > 0 && (
        <p className="text-[13px] text-attention">
          Fora da {collection ? 'coleta' : 'pesquisa'}: {missingNames.join(', ')}.
        </p>
      )}
      <p className="text-[13px] font-semibold text-attention">
        A coleta automática contraria os termos de uso do YouTube, que pode bloquear temporariamente os pedidos da sua
        rede. A decisão de iniciar é sua.
      </p>
      <p className="text-[13px] font-bold text-brand-deep">
        {isNextStep ? 'Cole este prompt no Claude Code' : 'Prompt da coleta, para coletar de novo'}
      </p>
      <ResearchPromptBox
        promptKind="claude"
        promptText={promptText}
        promptLabel="Prompt da coleta"
        copyLabel="Copiar prompt da coleta"
        copyVariant={isNextStep ? 'primary' : 'secondary'}
      />
      <p className="text-[11.5px] text-ink-3">Quando terminar, recarregue esta página.</p>
    </ResearchStepCard>
  )
}
