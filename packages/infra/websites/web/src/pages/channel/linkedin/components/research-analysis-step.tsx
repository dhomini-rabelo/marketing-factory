import { ResearchPromptBox } from '@/pages/channel/linkedin/components/research-prompt-box'
import type { ResearchStatus } from '@/pages/channel/linkedin/utils/research-status'

type ResearchAnalysisStepProps = {
  status: ResearchStatus
  promptText: string
}

export function ResearchAnalysisStep({ status, promptText }: ResearchAnalysisStepProps) {
  const isBlocked = status.state === 'not-done'

  return (
    <div
      data-passo="analise"
      data-estado={isBlocked ? 'bloqueado' : 'liberado'}
      className="grid gap-1.5 rounded-2 border border-line p-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-[14px] font-bold">Passo 2 · Análise no Claude Code</h3>
        {!isBlocked && <span className="text-xs font-bold text-brand">Próximo passo</span>}
      </div>
      {isBlocked ? (
        <p className="text-[13px] text-ink-3">Bloqueado: depende do passo 1, ainda não há concorrente coletado.</p>
      ) : (
        <>
          {status.state === 'partial' && (
            <p data-aviso="analise-parcial" className="text-[13px] text-attention">
              A coleta está parcial: a análise vai cobrir só os {status.collectedNames.length} concorrentes coletados.
            </p>
          )}
          <p className="text-[13px] font-bold text-brand-deep">Cole este prompt no Claude Code</p>
          <ResearchPromptBox
            promptKind="claude"
            promptText={promptText}
            promptLabel="Prompt para o Claude Code"
            copyLabel="Copiar prompt"
            copyVariant="primary"
          />
        </>
      )}
      <p className="text-[11.5px] text-ink-3">
        O app não sabe se a análise foi feita: ela é feita no Claude Code e o relatório fica em{' '}
        <code className="font-mono">coletas/{'{data}'}/analise.md</code>.
      </p>
    </div>
  )
}
