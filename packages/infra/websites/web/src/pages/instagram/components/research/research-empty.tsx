import { CollectionSteps } from '@/pages/instagram/components/collection-steps/collection-steps'

export function ResearchEmpty() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-3">
      <p className="text-ink-2">
        Ainda não há coleta avançada do Instagram. São duas etapas: copie o prompt 1 e cole no Grok;
        depois copie o 2 e cole no Claude Code.
      </p>
      <CollectionSteps />
    </div>
  )
}
