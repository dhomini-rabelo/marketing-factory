import { RESEARCH_CHIP_CLASS_NAME } from '@/layout/components/research/research-chip-class-names'
import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import type { AnalysisStatus } from '@/pages/channel/linkedin/utils/analysis-status'
import type { ResearchStatus } from '@/pages/channel/linkedin/utils/research-status'
import { ANALYSIS_STATE_CHIPS, ANALYSIS_STATE_CLASSES } from '@/pages/channel/linkedin/utils/research-texts'
import { cn } from '@/layout/utils/styles'

type ResearchAnalysisStepProps = {
  status: ResearchStatus
  analysisStatus: AnalysisStatus
  promptText: string
}

export function ResearchAnalysisStep({ status, analysisStatus, promptText }: ResearchAnalysisStepProps) {
  const isBlocked = status.state === 'not-done'
  const isDone = analysisStatus.state === 'done'
  const isNextStep = !isBlocked && (analysisStatus.state === 'not-done' || analysisStatus.state === 'outdated')
  const chipLabel = ANALYSIS_STATE_CHIPS[analysisStatus.state]

  return (
    <div
      data-passo="analise"
      data-estado={isBlocked ? 'bloqueado' : 'liberado'}
      data-analise={analysisStatus.state}
      className="grid gap-1.5 rounded-2 border border-line p-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-[14px] font-bold">Passo 2 · Análise no Claude Code</h3>
        {chipLabel && (
          <span className={cn(RESEARCH_CHIP_CLASS_NAME, ANALYSIS_STATE_CLASSES[analysisStatus.state])}>
            {chipLabel}
          </span>
        )}
        {isNextStep && <span className="text-xs font-bold text-brand">Próximo passo</span>}
      </div>
      {analysisStatus.label && <p className="text-[13px] text-ink-2">{analysisStatus.label}</p>}
      {isBlocked ? (
        <p className="text-[13px] text-ink-3">Bloqueado: depende do passo 1, ainda não há concorrente coletado.</p>
      ) : (
        <>
          {status.state === 'partial' && (
            <p data-aviso="analise-parcial" className="text-[13px] text-attention">
              A coleta está parcial: a análise vai cobrir só os {status.collectedNames.length} concorrentes coletados.
            </p>
          )}
          <p className="text-[13px] font-bold text-brand-deep">
            {isDone ? 'Prompt do Claude Code, para refazer a análise' : 'Cole este prompt no Claude Code'}
          </p>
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
        O prompt manda gravar a análise neste app e salvar o relatório em{' '}
        <code className="font-mono">coletas/{'{data}'}/analise.md</code>.
      </p>
    </div>
  )
}
