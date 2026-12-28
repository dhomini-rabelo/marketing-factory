import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepCard, type ResearchStepState } from '@/layout/components/research/research-step-card'
import { ResearchStepInstruction } from '@/layout/components/research/research-step-instruction'
import { ResearchNameList } from '@/pages/channel/linkedin/components/research-name-list'
import {
  formatCollectionDate,
  type CollectionState,
  type ResearchStatus,
} from '@/pages/channel/linkedin/utils/research-status'
import { GROK_PROMPT_PATH } from '@/pages/channel/linkedin/utils/research-texts'

const COLLECTION_CARD_STATES: Record<CollectionState, ResearchStepState> = {
  'not-done': 'not-done',
  partial: 'partial',
  complete: 'done',
}

type ResearchCollectStepProps = {
  status: ResearchStatus
  grokPromptText: string
}

export function ResearchCollectStep({ status, grokPromptText }: ResearchCollectStepProps) {
  const isNextStep = status.state === 'not-done'

  return (
    <ResearchStepCard title="1 · Coletar" state={COLLECTION_CARD_STATES[status.state]} isNextStep={isNextStep}>
      <ResearchStepInstruction>Cole no Grok.</ResearchStepInstruction>
      <ResearchPromptBox
        promptText={grokPromptText}
        promptLabel="Prompt para o Grok"
        copyLabel="Copiar prompt do Grok"
        copyVariant={isNextStep ? 'primary' : 'secondary'}
      >
        <p className="text-[13px] text-ink-2">
          {status.collectedNames.length} de {status.approvedTotal} concorrentes aprovados coletados
          {status.latestCollectionDate && <> · Coleta mais recente: {formatCollectionDate(status.latestCollectionDate)}</>}
        </p>
        <ResearchNameList list="faltam" title="Faltam:" names={status.missingNames} />
        <ResearchNameList list="partial" title="Vieram incompletos (partial):" names={status.partialNames} />
        <p className="text-[11.5px] text-ink-3">
          O texto vem de <code className="font-mono">{GROK_PROMPT_PATH}</code>, com o id do projeto e a API desta tela já
          preenchidos.
        </p>
      </ResearchPromptBox>
    </ResearchStepCard>
  )
}
