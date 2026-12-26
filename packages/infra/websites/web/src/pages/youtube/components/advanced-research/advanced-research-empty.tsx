import { YoutubeResearchPromptPanel } from '@/pages/youtube/components/advanced-research/research-prompts/youtube-research-prompt-panel'

export function AdvancedResearchEmpty() {
  return (
    <div className="mt-6 grid gap-4">
      <p className="text-ink-2">Nenhuma pesquisa do YouTube gravada ainda para este projeto.</p>
      <YoutubeResearchPromptPanel research={null} />
    </div>
  )
}
