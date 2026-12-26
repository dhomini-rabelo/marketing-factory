import { useParams } from 'react-router'
import { API_URL } from '@/core/config'
import { PromptCard } from '@/layout/components/common/prompt-card/prompt-card'
import { buildSearchSnapshotPrompt } from '@/layout/utils/prompts/build-search-snapshot-prompt'

const CARD_TITLE = 'Prompt para gravar o retrato'
const CARD_HINT = 'Cole no Claude Code junto com os arquivos exportados.'

export function SnapshotEmpty() {
  const { projectId = '' } = useParams()
  const promptText = buildSearchSnapshotPrompt({ projectId, apiUrl: API_URL })

  return (
    <div className="mt-6 max-w-2xl">
      <p className="mb-4 text-ink-2">Nenhum retrato do site no Google gravado ainda.</p>
      <PromptCard
        step={1}
        title={CARD_TITLE}
        hint={CARD_HINT}
        promptText={promptText}
        copyLabel="Copiar prompt"
        variant="primary"
      />
      <ol className="mt-4 list-decimal space-y-1 pl-5 text-[13px] text-ink-2">
        <li>Exporte do Search Console o relatório de Desempenho, com as abas Consultas e Páginas.</li>
        <li>Exporte o relatório de Indexação de páginas.</li>
        <li>Copie o prompt e cole no Claude Code com os arquivos.</li>
        <li>Recarregue esta tela.</li>
      </ol>
    </div>
  )
}
