import { API_URL } from '@/core/config'
import { PromptCard } from '@/layout/components/common/prompt-card/prompt-card'
import { buildPostPrompt } from '@/layout/utils/prompts/build-post-prompt'

type PostPromptCardProps = {
  projectId: string
}

const CARD_HINT = 'Cole o prompt no Claude Code: ele escreve o próximo post de blog ainda não gerado do calendário, salva o arquivo e marca o post como gerado aqui.'

export function PostPromptCard({ projectId }: PostPromptCardProps) {
  return (
    <PromptCard
      step={2}
      title="Gerar um post do calendário"
      hint={CARD_HINT}
      promptText={buildPostPrompt({ projectId, apiUrl: API_URL })}
      copyLabel="Copiar prompt do post"
      variant="secondary"
    />
  )
}
