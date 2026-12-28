import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepCard } from '@/layout/components/research/research-step-card'
import { ResearchStepInstruction } from '@/layout/components/research/research-step-instruction'
import { ResearchStepWarning } from '@/layout/components/research/research-step-warning'
import type { AnalysisStatus } from '@/pages/channel/linkedin/utils/analysis-status'
import type { ResearchStatus } from '@/pages/channel/linkedin/utils/research-status'
import { buildAnalysisInstruction } from '@/pages/channel/linkedin/utils/research-steps'

type ResearchAnalysisStepProps = {
  status: ResearchStatus
  analysisStatus: AnalysisStatus
  promptText: string
}

export function ResearchAnalysisStep({ status, analysisStatus, promptText }: ResearchAnalysisStepProps) {
  const { state, label } = analysisStatus
  const hasCollection = status.state !== 'not-done'
  const isBlocked = !hasCollection && state === 'not-done'
  const isNextStep = hasCollection && (state === 'not-done' || state === 'outdated')
  const isUnavailable = state === 'unavailable'

  return (
    <ResearchStepCard title="2 · Analisar" state={isBlocked ? 'blocked' : state} isNextStep={isNextStep}>
      <ResearchStepInstruction>{buildAnalysisInstruction(analysisStatus, hasCollection)}</ResearchStepInstruction>
      {isUnavailable && <ResearchStepWarning>{label}</ResearchStepWarning>}
      {hasCollection && (
        <ResearchPromptBox
          promptText={promptText}
          promptLabel="Prompt para o Claude Code"
          copyLabel="Copiar prompt"
          copyVariant={isNextStep ? 'primary' : 'secondary'}
        >
          {label && !isUnavailable && <p className="text-[13px] text-ink-2">{label}</p>}
          {status.state === 'partial' && (
            <p data-aviso="analise-parcial" className="text-[13px] text-attention">
              A coleta está parcial: a análise vai cobrir só os {status.collectedNames.length} concorrentes coletados.
            </p>
          )}
          <p className="text-[11.5px] text-ink-3">
            O prompt manda gravar a análise neste app e salvar o relatório em{' '}
            <code className="font-mono">coletas/{'{data}'}/analise.md</code>.
          </p>
        </ResearchPromptBox>
      )}
    </ResearchStepCard>
  )
}
