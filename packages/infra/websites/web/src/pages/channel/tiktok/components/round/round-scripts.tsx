import type { TiktokRoundData } from '@/api/models/tiktok-round-data'
import { NewRoundScript } from '@/pages/channel/tiktok/components/round/new-round-script'
import { RoundScript } from '@/pages/channel/tiktok/components/round/round-script'
import { RoundScriptBlocks } from '@/pages/channel/tiktok/components/round/round-script-blocks'
import { getResearchScript, PAGES_RESEARCH_SCRIPT } from '@/pages/channel/tiktok/utils/build-research-script'
import { SCRIPT_ID } from '@/pages/channel/tiktok/utils/page-parts'

type RoundScriptsProps = {
  data: Pick<TiktokRoundData, 'scriptVersion'>
  isOpen: boolean
  onToggle: () => void
}

export function RoundScripts({ data, isOpen, onToggle }: RoundScriptsProps) {
  const script = getResearchScript(data)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <section id={SCRIPT_ID} aria-label="Roteiro" className="scroll-mt-16 max-xl:scroll-mt-24">
        <RoundScript label={script.toggleLabel} isOpen={isOpen} onToggle={onToggle}>
          <RoundScriptBlocks script={script} />
        </RoundScript>
      </section>
      {script !== PAGES_RESEARCH_SCRIPT && <NewRoundScript />}
    </div>
  )
}
