import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepCard } from '@/layout/components/research/research-step-card'
import { ResearchStepInstruction } from '@/layout/components/research/research-step-instruction'
import { ResearchStepWarning } from '@/layout/components/research/research-step-warning'
import type { RedditResearchStatus } from '@/pages/reddit/utils/build-reddit-research-status'

type CollectionStepProps = {
  status: RedditResearchStatus
  promptText: string
}

export function CollectionStep({ status, promptText }: CollectionStepProps) {
  const isNextStep = status.nextStep === 'collection'
  const isUnrecorded = !status.collection && status.collectionState !== 'not-done'

  return (
    <ResearchStepCard title="1 · Coletar" state={status.collectionState} isNextStep={isNextStep}>
      <ResearchStepInstruction>Cole no Claude Code, aberto na raiz do repositório.</ResearchStepInstruction>
      {isUnrecorded && (
        <ResearchStepInstruction>A pesquisa gravada não tem coleta registrada neste app.</ResearchStepInstruction>
      )}
      <ResearchStepWarning>
        O Reddit pede que programas não leiam o site e pode bloquear sua rede por um tempo. A decisão de iniciar é sua.
      </ResearchStepWarning>
      <ResearchPromptBox
        promptText={promptText}
        promptLabel="Prompt da coleta"
        copyLabel="Copiar prompt da coleta"
        copyVariant={isNextStep ? 'primary' : 'secondary'}
      >
        <p className="text-[13px] text-ink-2">
          Ele monta as buscas, mostra tudo e só começa quando você responder continuar.
        </p>
        {status.collection && <p className="text-[13px] text-ink-2">{status.collection.description}</p>}
        <p className="text-[11.5px] text-ink-3">Quando terminar, recarregue esta página.</p>
      </ResearchPromptBox>
    </ResearchStepCard>
  )
}
