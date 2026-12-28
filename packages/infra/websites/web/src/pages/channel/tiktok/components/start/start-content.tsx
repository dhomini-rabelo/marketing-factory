import { StartScript } from '@/pages/channel/tiktok/components/start/start-script'
import { buildEmptyResearchText } from '@/layout/utils/research/build-empty-research-text'

type StartContentProps = {
  isScriptOpen: boolean
  onToggleScript: () => void
}

export function StartContent({ isScriptOpen, onToggleScript }: StartContentProps) {
  return (
    <>
      <p className="text-sm text-ink-2">{buildEmptyResearchText('do TikTok')}</p>
      <StartScript isOpen={isScriptOpen} onToggle={onToggleScript} />
    </>
  )
}
