import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepCard } from '@/layout/components/research/research-step-card'
import { ResearchStepInstruction } from '@/layout/components/research/research-step-instruction'
import type { MarketResearchStatus } from '@/pages/project-home/utils/build-market-research-status'
import { MARKET_CHAPTERS } from '@/pages/project-home/utils/market-chapters'

type SummaryStepProps = {
  status: MarketResearchStatus
  promptText: string
}

export function SummaryStep({ status, promptText }: SummaryStepProps) {
  const isNextStep = status.nextStep === 'summary'
  const missingLabels = status.missingChapterIds.map((chapterId) => MARKET_CHAPTERS[chapterId].label).join(', ')

  return (
    <ResearchStepCard title="2 · Resumir" state={status.summaryState} isNextStep={isNextStep}>
      {status.summaryState === 'blocked' ? (
        <ResearchStepInstruction>
          Falta gravar: {missingLabels}. O Resumo só pode ser feito com os três.
        </ResearchStepInstruction>
      ) : (
        <>
          <ResearchStepInstruction>Cole no Claude Code.</ResearchStepInstruction>
          <ResearchPromptBox
            promptText={promptText}
            promptLabel="Prompt para o Claude Code"
            copyLabel="Copiar prompt do Claude Code"
            copyVariant={isNextStep ? 'primary' : 'secondary'}
          >
            <p className="text-[13px] text-ink-2">
              Lê os três capítulos, confere cada afirmação com a evidência e grava o Resumo. Não pesquisa nada novo.
            </p>
            {status.summaryState === 'outdated' && (
              <p className="text-[13px] text-attention">
                A pesquisa mudou depois deste Resumo. Rode o passo 2 de novo.
              </p>
            )}
            <p className="text-[11.5px] text-ink-3">Quando terminar, recarregue esta página.</p>
          </ResearchPromptBox>
        </>
      )}
    </ResearchStepCard>
  )
}
