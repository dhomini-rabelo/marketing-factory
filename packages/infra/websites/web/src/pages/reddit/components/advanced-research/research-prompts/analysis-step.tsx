import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepCard } from '@/layout/components/research/research-step-card'
import { ResearchStepInstruction } from '@/layout/components/research/research-step-instruction'
import type { RedditResearchStatus } from '@/pages/reddit/utils/build-reddit-research-status'

type AnalysisStepProps = {
  status: RedditResearchStatus
  promptText: string
}

export function AnalysisStep({ status, promptText }: AnalysisStepProps) {
  const isNextStep = status.nextStep === 'analysis'

  return (
    <ResearchStepCard title="2 · Analisar" state={status.analysisState} isNextStep={isNextStep}>
      {status.collection ? (
        <>
          <ResearchStepInstruction>Cole no Claude Code, aberto na raiz do repositório.</ResearchStepInstruction>
          <ResearchPromptBox
            promptText={promptText}
            promptLabel="Prompt da análise"
            copyLabel="Copiar prompt da análise"
            copyVariant={isNextStep ? 'primary' : 'secondary'}
          >
            <p className="text-[13px] text-ink-2">
              Ele lê o que foi coletado, escreve as partes e grava a pesquisa aqui. Não faz pedidos ao Reddit.
            </p>
            {status.analysisState === 'outdated' && (
              <p className="text-[13px] text-attention">Há uma coleta mais nova que a pesquisa. Rode o passo 2 de novo.</p>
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
