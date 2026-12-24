import { useRef } from 'react'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'
import type { ResearchStatus } from '@/pages/channel/linkedin/utils/research-status'

type ResearchAnalysisStepProps = {
  status: ResearchStatus
  promptText: string
}

export function ResearchAnalysisStep({ status, promptText }: ResearchAnalysisStepProps) {
  const promptRef = useRef<HTMLPreElement>(null)
  const isBlocked = status.state === 'not-done'

  return (
    <div
      data-passo="analise"
      data-estado={isBlocked ? 'bloqueado' : 'liberado'}
      className="grid gap-1.5 rounded-2 border border-line p-4"
    >
      <div className="flex items-center gap-2.5">
        <h3 className="text-[15px] font-bold">Passo 2 · Análise no Claude Code</h3>
        {!isBlocked && <span className="text-xs font-bold text-brand">Próximo passo</span>}
      </div>
      {isBlocked ? (
        <p className="text-[13.5px] text-ink-3">Bloqueado: depende do passo 1, ainda não há concorrente coletado.</p>
      ) : (
        <>
          <p className="text-[15px] font-bold text-brand-deep">Cole este prompt no Claude Code</p>
          {status.state === 'partial' && (
            <p data-aviso="analise-parcial" className="text-[13.5px] text-attention">
              A coleta está parcial: a análise vai cobrir só os {status.collectedNames.length} concorrentes coletados.
            </p>
          )}
          <pre
            ref={promptRef}
            aria-label="Prompt para o Claude Code"
            className="whitespace-pre-wrap break-words rounded-1 bg-code-bg px-3 py-2.5 font-mono text-xs leading-[1.55] text-code-text"
          >
            {promptText}
          </pre>
          <CopyButton textToCopy={promptText} selectableRef={promptRef} label="Copiar prompt" variant="primary" />
        </>
      )}
      <p className="text-xs text-ink-3">
        O app não sabe se a análise foi feita: ela é feita no Claude Code e o relatório fica em{' '}
        <code className="font-mono">coletas/{'{data}'}/analise.md</code>.
      </p>
    </div>
  )
}
