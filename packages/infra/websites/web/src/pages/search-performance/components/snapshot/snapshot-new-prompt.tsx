import { API_URL } from '@/core/config'
import { PromptCard } from '@/layout/components/common/prompt-card/prompt-card'
import { buildSearchSnapshotPrompt } from '@/layout/utils/prompts/build-search-snapshot-prompt'

type SnapshotNewPromptProps = {
  projectId: string
}

export function SnapshotNewPrompt({ projectId }: SnapshotNewPromptProps) {
  return (
    <PromptCard
      step={1}
      title="Gravar um novo retrato"
      hint="Exporte de novo do Search Console e cole este prompt no Claude Code com os arquivos."
      promptText={buildSearchSnapshotPrompt({ projectId, apiUrl: API_URL })}
      copyLabel="Copiar prompt"
      variant="secondary"
    />
  )
}
