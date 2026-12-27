import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepCard } from '@/layout/components/research/research-step-card'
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
    <ResearchStepCard title="Passo 1 · Pesquisa no Grok" state={status.researchState} isNextStep={isNextStep}>
      <p className="text-[13px] text-ink-2">
        Pesquisa o mercado, os clientes e os concorrentes em páginas públicas e grava os três capítulos aqui. Também
        funciona no Claude Code. A ferramenta precisa rodar nesta máquina, para alcançar o app.
      </p>
      <p className="text-[13px] text-ink-2">
        {savedCount} de {RESEARCHED_CHAPTER_IDS.length} capítulos gravados.
      </p>
      <p className="text-[13px] text-attention">
        Se o país do projeto não estiver claro, ou se já houver pesquisa gravada, ele para e pergunta.
      </p>
      <p className="text-[13px] font-bold text-brand-deep">
        {isNextStep ? 'Cole este prompt no Grok' : 'Prompt do Grok, para pesquisar de novo'}
      </p>
      <ResearchPromptBox
        promptKind="grok"
        promptText={promptText}
        promptLabel="Prompt para o Grok"
        copyLabel="Copiar prompt do Grok"
        copyVariant="secondary"
      />
      <p className="text-[11.5px] text-ink-3">Quando terminar, recarregue esta página.</p>
    </ResearchStepCard>
  )
}
