import { useState } from 'react'
import { PromptCard } from '@/layout/components/common/prompt-card/prompt-card'
import { Button } from '@/layout/components/ui/button'

type RefreshPagesAnalysisProps = {
  promptText: string
}

export function RefreshPagesAnalysis({ promptText }: RefreshPagesAnalysisProps) {
  const [isPromptOpen, setIsPromptOpen] = useState(false)

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-ink-2">Os números por página vêm do último retrato. Para atualizar, grave um retrato novo.</p>
        <Button variant="secondary" onClick={() => setIsPromptOpen(!isPromptOpen)} aria-expanded={isPromptOpen}>
          Atualizar análise de páginas
        </Button>
      </div>
      {isPromptOpen && (
        <PromptCard
          step={1}
          title="Gravar um novo retrato"
          hint="Exporte de novo do Search Console e cole este prompt no Claude Code com os arquivos."
          promptText={promptText}
          copyLabel="Copiar prompt"
          variant="secondary"
        />
      )}
    </div>
  )
}
