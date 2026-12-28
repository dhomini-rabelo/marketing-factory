import { RoundScript } from '@/pages/channel/tiktok/components/round/round-script'
import { RoundScriptBlocks } from '@/pages/channel/tiktok/components/round/round-script-blocks'
import { StartOffer } from '@/pages/channel/tiktok/components/start-offer'
import { PAGES_RESEARCH_SCRIPT } from '@/pages/channel/tiktok/utils/build-research-script'
import { SCRIPT_ID } from '@/pages/channel/tiktok/utils/page-parts'

type StartScriptProps = {
  isOpen: boolean
  onToggle: () => void
}

export function StartScript({ isOpen, onToggle }: StartScriptProps) {
  return (
    <section id={SCRIPT_ID} aria-label="Roteiro" className="scroll-mt-16 max-xl:scroll-mt-24">
      <RoundScript label={PAGES_RESEARCH_SCRIPT.toggleLabel} isOpen={isOpen} onToggle={onToggle}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
          <StartOffer />
          <RoundScriptBlocks script={PAGES_RESEARCH_SCRIPT} />
        </div>
      </RoundScript>
    </section>
  )
}
