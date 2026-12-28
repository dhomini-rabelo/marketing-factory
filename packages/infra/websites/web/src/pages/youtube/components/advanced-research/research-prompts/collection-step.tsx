import type { YoutubeCollection } from '@/api/models/youtube-collection'
import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepCard } from '@/layout/components/research/research-step-card'
import { ResearchStepInstruction } from '@/layout/components/research/research-step-instruction'
import { ResearchStepWarning } from '@/layout/components/research/research-step-warning'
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
    <ResearchStepCard title="1 · Coletar" state={status.collectionState} isNextStep={isNextStep}>
      <ResearchStepInstruction>Cole no Claude Code, aberto na raiz do repositório.</ResearchStepInstruction>
      <ResearchStepWarning>
        A coleta contraria os termos de uso do YouTube, que pode bloquear sua rede por um tempo. A decisão de iniciar é
        sua.
      </ResearchStepWarning>
      {collection?.status === 'blocked' && (
        <ResearchStepWarning>
          <span className="line-clamp-2">
            Não tente de novo para contornar. O YouTube bloqueou a coleta: {collection.stopReason?.replace(/\.+$/, '')}.
          </span>
        </ResearchStepWarning>
      )}
      <ResearchPromptBox
        promptText={promptText}
        promptLabel="Prompt da coleta"
        copyLabel="Copiar prompt da coleta"
        copyVariant={isNextStep ? 'primary' : 'secondary'}
      >
        <p className="text-[13px] text-ink-2">
          Ele monta as buscas, mostra tudo e só começa quando você responder continuar.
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
        <p className="text-[11.5px] text-ink-3">Quando terminar, recarregue esta página.</p>
      </ResearchPromptBox>
    </ResearchStepCard>
  )
}
