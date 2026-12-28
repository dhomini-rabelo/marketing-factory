import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepCard } from '@/layout/components/research/research-step-card'
import { ResearchStepInstruction } from '@/layout/components/research/research-step-instruction'
import { ResearchStepWarning } from '@/layout/components/research/research-step-warning'
import type { AdsResearchStatus } from '@/pages/channel/ads/utils/build-ads-research-status'

type CollectionStepProps = {
  status: AdsResearchStatus
  promptText: string
}

export function CollectionStep({ status, promptText }: CollectionStepProps) {
  const isNextStep = status.nextStep === 'collection'

  return (
    <ResearchStepCard title="1 · Coletar" state={status.collectionState} isNextStep={isNextStep}>
      <ResearchStepInstruction>Cole no Claude Code, aberto na raiz do repositório.</ResearchStepInstruction>
      <ResearchStepWarning>
        As bibliotecas de anúncios podem recusar a leitura automática. Nesse caso, o prompt para e você pode salvar as
        páginas.
      </ResearchStepWarning>
      <ResearchPromptBox
        promptText={promptText}
        promptLabel="Prompt da coleta"
        copyLabel="Copiar prompt da coleta"
        copyVariant={isNextStep ? 'primary' : 'secondary'}
      >
        <p className="text-[13px] text-ink-2">Ele mostra as buscas e só começa quando você responder continuar.</p>
        {status.collection && <p className="text-[13px] text-ink-2">{status.collection.description}</p>}
        <p className="text-[11.5px] text-ink-3">Quando terminar, recarregue esta página.</p>
      </ResearchPromptBox>
    </ResearchStepCard>
  )
}
