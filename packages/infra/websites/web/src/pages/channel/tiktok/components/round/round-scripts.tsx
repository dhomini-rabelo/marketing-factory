import type { TiktokRoundData } from '@/api/models/tiktok-round-data'
import { RoundScript } from '@/pages/channel/tiktok/components/round/round-script'
import { TiktokCopyPrompt } from '@/pages/channel/tiktok/components/start/tiktok-copy-prompt'
import { getResearchScript, PAGES_RESEARCH_SCRIPT } from '@/pages/channel/tiktok/utils/build-research-script'

export function RoundScripts({ data }: { data: Pick<TiktokRoundData, 'scriptVersion'> }) {
  const script = getResearchScript(data)

  return (
    <>
      <RoundScript script={script} />
      {script !== PAGES_RESEARCH_SCRIPT && (
        <RoundScript
          script={PAGES_RESEARCH_SCRIPT}
          label={`Roteiro da rodada nova (${PAGES_RESEARCH_SCRIPT.countLabel})`}
          action={<TiktokCopyPrompt scriptVersion={2} label="Copiar o prompt da rodada nova" />}
        />
      )}
    </>
  )
}
