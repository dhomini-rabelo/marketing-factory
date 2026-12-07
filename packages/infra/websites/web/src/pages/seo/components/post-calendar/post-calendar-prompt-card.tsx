import { API_URL } from '@/core/config'
import { PromptCard } from '@/layout/components/common/prompt-card/prompt-card'
import { buildPostCalendarPrompt } from '@/layout/utils/prompts/build-post-calendar-prompt'

type PostCalendarPromptCardProps = {
  projectId: string
  title: string
  variant: 'primary' | 'secondary'
}

const CARD_HINT = 'Cole o prompt no Claude Code, responda o que o agente perguntar e recarregue esta tela quando ele disser que gravou.'

export function PostCalendarPromptCard({ projectId, title, variant }: PostCalendarPromptCardProps) {
  return (
    <PromptCard
      step={1}
      title={title}
      hint={CARD_HINT}
      promptText={buildPostCalendarPrompt({ projectId, apiUrl: API_URL })}
      copyLabel="Copiar prompt do calendário"
      variant={variant}
    />
  )
}
