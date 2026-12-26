import { ResearchNameList } from '@/pages/channel/linkedin/components/research-name-list'
import { RESEARCH_CHIP_CLASS_NAME } from '@/layout/components/research/research-chip-class-names'
import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { formatCollectionDate, type ResearchStatus } from '@/pages/channel/linkedin/utils/research-status'
import {
  COLLECTION_STATE_CLASSES,
  COLLECTION_STATE_LABELS,
  GROK_PROMPT_PATH,
} from '@/pages/channel/linkedin/utils/research-texts'
import { cn } from '@/layout/utils/styles'

type ResearchCollectStepProps = {
  status: ResearchStatus
  grokPromptText: string
}

export function ResearchCollectStep({ status, grokPromptText }: ResearchCollectStepProps) {
  const isNextStep = status.state === 'not-done'

  return (
    <div data-passo="coleta" data-estado={status.state} className="grid gap-1.5 rounded-2 border border-line p-3">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-[14px] font-bold">Passo 1 · Coleta no Grok</h3>
        <span className={cn(RESEARCH_CHIP_CLASS_NAME, COLLECTION_STATE_CLASSES[status.state])}>
          {COLLECTION_STATE_LABELS[status.state]}
        </span>
        {isNextStep && <span className="text-xs font-bold text-brand">Próximo passo</span>}
      </div>
      <p className="text-[13px] text-ink-2">
        {status.collectedNames.length} de {status.approvedTotal} concorrentes aprovados coletados
        {status.latestCollectionDate && <> · Coleta mais recente: {formatCollectionDate(status.latestCollectionDate)}</>}
      </p>
      <ResearchNameList list="faltam" title="Faltam:" names={status.missingNames} />
      <ResearchNameList list="partial" title="Vieram incompletos (partial):" names={status.partialNames} />
      <p className="text-[13px] font-bold text-brand-deep">
        {isNextStep ? 'Cole este prompt no Grok' : 'Prompt do Grok, para coletar de novo ou completar'}
      </p>
      <ResearchPromptBox
        promptKind="grok"
        promptText={grokPromptText}
        promptLabel="Prompt para o Grok"
        copyLabel="Copiar prompt do Grok"
        copyVariant="secondary"
      />
      <p className="text-[11.5px] text-ink-3">
        O texto vem de <code className="font-mono">{GROK_PROMPT_PATH}</code>, com o id do projeto e a API desta tela já preenchidos.
      </p>
    </div>
  )
}
