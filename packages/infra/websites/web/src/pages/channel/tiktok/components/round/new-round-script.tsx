import { useState } from 'react'
import { RoundScript } from '@/pages/channel/tiktok/components/round/round-script'
import { RoundScriptBlocks } from '@/pages/channel/tiktok/components/round/round-script-blocks'
import { TiktokCopyPrompt } from '@/pages/channel/tiktok/components/start/tiktok-copy-prompt'
import { PAGES_RESEARCH_SCRIPT } from '@/pages/channel/tiktok/utils/build-research-script'

export function NewRoundScript() {
  const [isOpen, setIsOpen] = useState(false)

  function handleToggle() {
    setIsOpen(!isOpen)
  }

  return (
    <RoundScript
      label={`Roteiro da rodada nova (${PAGES_RESEARCH_SCRIPT.countLabel})`}
      isOpen={isOpen}
      onToggle={handleToggle}
    >
      <RoundScriptBlocks
        script={PAGES_RESEARCH_SCRIPT}
        action={<TiktokCopyPrompt scriptVersion={2} label="Copiar o prompt da rodada nova" />}
      />
    </RoundScript>
  )
}
