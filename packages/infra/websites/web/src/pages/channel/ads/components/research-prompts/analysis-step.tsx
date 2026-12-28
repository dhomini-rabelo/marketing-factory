import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepCard } from '@/layout/components/research/research-step-card'
import { ResearchStepInstruction } from '@/layout/components/research/research-step-instruction'
import type { AdsResearchStatus } from '@/pages/channel/ads/utils/build-ads-research-status'

type AnalysisStepProps = {
  status: AdsResearchStatus
  hasAnalysis: boolean
  promptText: string
}

export function AnalysisStep({ status, hasAnalysis, promptText }: AnalysisStepProps) {
  const isNextStep = status.nextStep === 'analysis'

  return (
    <ResearchStepCard title="2 · Analisar" state={status.analysisState} isNextStep={isNextStep}>
      {status.collection ? (
        <>
          <ResearchStepInstruction>Cole no Claude Code, aberto na raiz do repositório.</ResearchStepInstruction>
          {hasAnalysis && !status.isAnalysisLinked && (
            <ResearchStepInstruction>
              Não há registro de que a análise desta página usou a coleta do passo 1.
            </ResearchStepInstruction>
          )}
          <ResearchPromptBox
            promptText={promptText}
            promptLabel="Prompt da análise"
            copyLabel="Copiar prompt da análise"
            copyVariant={isNextStep ? 'primary' : 'secondary'}
          >
            <p className="text-[13px] text-ink-2">
              Ele lê a coleta, pergunta antes de substituir a análise atual e grava o resultado aqui.
            </p>
            {status.analysisState === 'outdated' && (
              <p className="text-[13px] text-attention">Há uma coleta mais nova que a análise. Rode o passo 2 de novo.</p>
            )}
            <p className="text-[11.5px] text-ink-3">Quando terminar, recarregue esta página.</p>
          </ResearchPromptBox>
        </>
      ) : (
        <ResearchStepInstruction>
          {hasAnalysis
            ? 'A análise desta página não tem coleta registrada. Registre a coleta no passo 1 para refazê-la.'
            : 'Registre a coleta no passo 1 para liberar a análise.'}
        </ResearchStepInstruction>
      )}
    </ResearchStepCard>
  )
}
