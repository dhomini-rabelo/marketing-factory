import { useRef } from 'react'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'
import { ResearchNameList } from '@/pages/channel/linkedin/components/research-name-list'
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
  const promptRef = useRef<HTMLPreElement>(null)
  const isNextStep = status.state === 'not-done'

  return (
    <div data-passo="coleta" data-estado={status.state} className="grid gap-1.5 rounded-2 border border-line p-4">
      <div className="flex items-center gap-2.5">
        <h3 className="text-[15px] font-bold">Passo 1 · Coleta no Grok</h3>
        <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-bold', COLLECTION_STATE_CLASSES[status.state])}>
          {COLLECTION_STATE_LABELS[status.state]}
        </span>
        {isNextStep && <span className="text-xs font-bold text-brand">Próximo passo</span>}
      </div>
      <p className="text-[13.5px] text-ink-2">
        {status.collectedNames.length} de {status.approvedTotal} concorrentes aprovados coletados
      </p>
      <ResearchNameList list="faltam" title="Faltam:" names={status.missingNames} />
      <ResearchNameList list="partial" title="Vieram incompletos (partial):" names={status.partialNames} />
      {status.latestCollectionDate && (
        <p className="text-[13.5px] text-ink-2">
          Coleta mais recente: {formatCollectionDate(status.latestCollectionDate)}
        </p>
      )}
      <p className="text-[15px] font-bold text-brand-deep">
        {isNextStep ? 'Cole este prompt no Grok' : 'Prompt do Grok, para coletar de novo ou completar'}
      </p>
      <pre
        ref={promptRef}
        aria-label="Prompt para o Grok"
        className="max-h-56 overflow-y-auto whitespace-pre-wrap break-words rounded-1 bg-code-bg px-3 py-2.5 font-mono text-xs leading-[1.55] text-code-text"
      >
        {grokPromptText}
      </pre>
      <CopyButton textToCopy={grokPromptText} selectableRef={promptRef} label="Copiar prompt do Grok" variant="secondary" />
      <p className="text-xs text-ink-3">
        O texto vem de <code className="font-mono">{GROK_PROMPT_PATH}</code>, com o id do projeto e a API desta tela já preenchidos.
      </p>
    </div>
  )
}
