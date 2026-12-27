import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepCard } from '@/layout/components/research/research-step-card'
import type { MarketResearchStatus } from '@/pages/project-home/utils/build-market-research-status'
import { MARKET_CHAPTERS } from '@/pages/project-home/utils/market-chapters'

type SummaryStepProps = {
  status: MarketResearchStatus
  promptText: string
}

export function SummaryStep({ status, promptText }: SummaryStepProps) {
  const isBlocked = status.summaryState === 'blocked'
  const isNextStep = status.nextStep === 'summary'
  const missingLabels = status.missingChapterIds.map((chapterId) => MARKET_CHAPTERS[chapterId].label).join(', ')

  return (
    <ResearchStepCard title="Passo 2 · Resumo no Claude Code" state={status.summaryState} isNextStep={isNextStep}>
      <p className="text-[13px] text-ink-2">
        Lê os três capítulos, confere cada afirmação com a evidência e grava o Resumo. Não pesquisa nada novo.
      </p>
      {isBlocked ? (
        <p className="text-[13px] text-ink-3">Falta gravar: {missingLabels}. O Resumo só pode ser feito com os três.</p>
      ) : (
        <>
          {status.summaryState === 'outdated' && (
            <p className="text-[13px] text-attention">
              A pesquisa mudou depois deste Resumo. Rode o passo 2 de novo.
            </p>
          )}
          <p className="text-[13px] font-bold text-brand-deep">
            {isNextStep ? 'Cole este prompt no Claude Code' : 'Prompt do Claude Code, para refazer o Resumo'}
          </p>
          <ResearchPromptBox
            promptKind="claude"
            promptText={promptText}
            promptLabel="Prompt para o Claude Code"
            copyLabel="Copiar prompt do Claude Code"
            copyVariant="primary"
          />
          <p className="text-[11.5px] text-ink-3">Quando terminar, recarregue esta página.</p>
        </>
      )}
    </ResearchStepCard>
  )
}
