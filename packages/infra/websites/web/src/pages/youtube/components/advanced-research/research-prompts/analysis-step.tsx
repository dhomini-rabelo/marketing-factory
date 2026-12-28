import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepCard } from '@/layout/components/research/research-step-card'
import { ResearchStepInstruction } from '@/layout/components/research/research-step-instruction'
import type { YoutubeResearchStatus } from '@/pages/youtube/utils/build-youtube-research-status'

type AnalysisStepProps = {
  status: YoutubeResearchStatus
  hasCollection: boolean
  promptText: string
}

export function AnalysisStep({ status, hasCollection, promptText }: AnalysisStepProps) {
  const isNextStep = status.nextStep === 'analysis'

  return (
    <ResearchStepCard title="2 · Analisar" state={status.analysisState} isNextStep={isNextStep}>
      {hasCollection ? (
        <>
          <ResearchStepInstruction>Cole no Claude Code, na mesma máquina da coleta.</ResearchStepInstruction>
          <ResearchPromptBox
            promptText={promptText}
            promptLabel="Prompt da análise"
            copyLabel="Copiar prompt da análise"
            copyVariant={isNextStep ? 'primary' : 'secondary'}
          >
            <p className="text-[13px] text-ink-2">
              Ele lê o que foi coletado, escreve os capítulos e grava a pesquisa aqui. Não faz pedidos ao YouTube.
            </p>
            {status.analysisState === 'outdated' && (
              <p className="text-[13px] text-attention">Há uma coleta mais nova que a pesquisa. Rode o passo 2 de novo.</p>
            )}
            {status.missingFromResearch.length > 0 && (
              <p className="text-[13px] text-attention">Fora da pesquisa: {status.missingFromResearch.join(', ')}.</p>
            )}
            <p className="text-[11.5px] text-ink-3">Quando terminar, recarregue esta página.</p>
          </ResearchPromptBox>
        </>
      ) : (
        <ResearchStepInstruction>
          {status.analysisState === 'blocked'
            ? 'Registre a coleta no passo 1 para liberar a análise.'
            : 'Para refazer a análise, registre antes uma coleta no passo 1.'}
        </ResearchStepInstruction>
      )}
    </ResearchStepCard>
  )
}
