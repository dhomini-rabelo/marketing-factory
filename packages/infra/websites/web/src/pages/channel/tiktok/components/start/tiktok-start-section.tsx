import type { TiktokRoundSummary } from '@/api/models/tiktok'
import type { TiktokRoundData } from '@/api/models/tiktok-round-data'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { RoundNotice } from '@/pages/channel/tiktok/components/round/round-notice'
import { TiktokCopyPrompt } from '@/pages/channel/tiktok/components/start/tiktok-copy-prompt'
import { TiktokStartReady } from '@/pages/channel/tiktok/components/start/tiktok-start-ready'

type TiktokStartSectionProps = {
  id: string
  rounds: TiktokRoundSummary[]
  openRound?: Pick<TiktokRoundData, 'scriptVersion'>
}

export function TiktokStartSection({ id, rounds, openRound }: TiktokStartSectionProps) {
  if (rounds.length > 0) {
    return (
      <section
        id={id}
        aria-label="Começo"
        className="flex scroll-mt-16 flex-wrap items-center justify-between gap-3.5 max-xl:scroll-mt-24"
      >
        <RoundNotice rounds={rounds} />
        {openRound && <TiktokCopyPrompt scriptVersion={openRound.scriptVersion} />}
      </section>
    )
  }

  return (
    <ResearchSection id={id} title="Comece pela pesquisa do TikTok" note="ainda não há rodada">
      <TiktokStartReady />
    </ResearchSection>
  )
}
