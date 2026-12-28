import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepCard } from '@/layout/components/research/research-step-card'
import { ResearchStepInstruction } from '@/layout/components/research/research-step-instruction'
import {
  RESEARCHED_CHAPTER_IDS,
  type MarketResearchStatus,
} from '@/pages/project-home/utils/build-market-research-status'

type GrokResearchStepProps = {
  status: MarketResearchStatus
  promptText: string
}

export function GrokResearchStep({ status, promptText }: GrokResearchStepProps) {
  const isNextStep = status.nextStep === 'research'
  const savedCount = RESEARCHED_CHAPTER_IDS.length - status.missingChapterIds.length

  return (
    <ResearchStepCard title="1 · Pesquisar" state={status.researchState} isNextStep={isNextStep}>
      <ResearchStepInstruction>Cole no Grok ou no Claude Code, nesta máquina.</ResearchStepInstruction>
      <ResearchPromptBox
        promptText={promptText}
        promptLabel="Prompt para o Grok"
        copyLabel="Copiar prompt do Grok"
        copyVariant={isNextStep ? 'primary' : 'secondary'}
      >
        <p className="text-[13px] text-ink-2">
          Pesquisa o mercado, os clientes e os concorrentes em páginas públicas e grava os três capítulos aqui.
        </p>
        <p className="text-[13px] text-ink-2">
          {savedCount} de {RESEARCHED_CHAPTER_IDS.length} capítulos gravados.
        </p>
        <p className="text-[13px] text-attention">
          Se o país do projeto não estiver claro, ou se já houver pesquisa gravada, ele para e pergunta.
        </p>
        <p className="text-[11.5px] text-ink-3">Quando terminar, recarregue esta página.</p>
      </ResearchPromptBox>
    </ResearchStepCard>
  )
}
