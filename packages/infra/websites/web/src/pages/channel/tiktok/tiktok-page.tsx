import { useState } from 'react'
import { flushSync } from 'react-dom'
import { useParams } from 'react-router'
import { ApiError } from '@/api/client'
import { Channel } from '@/api/models/channel-analysis'
import { useChannelData } from '@/layout/hooks/api/use-channel-data'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useTiktokRoundsData } from '@/layout/hooks/api/use-tiktok-rounds-data'
import { scrollToSection } from '@/layout/utils/scroll-to-section'
import { cn } from '@/layout/utils/styles'
import { ChannelLoading } from '@/pages/channel/components/channel-loading'
import { RoundContent } from '@/pages/channel/tiktok/components/round/round-content'
import { RoundError } from '@/pages/channel/tiktok/components/round/round-error'
import { RoundScripts } from '@/pages/channel/tiktok/components/round/round-scripts'
import { RoundSwitch } from '@/pages/channel/tiktok/components/round/round-switch'
import { StartContent } from '@/pages/channel/tiktok/components/start/start-content'
import { TiktokResearchSteps } from '@/pages/channel/tiktok/components/start/tiktok-research-steps'
import { TiktokFrame } from '@/pages/channel/tiktok/components/tiktok-frame'
import { TiktokPageContent } from '@/pages/channel/tiktok/components/tiktok-page-content'
import { TopNav } from '@/pages/channel/tiktok/components/top-nav'
import { useChapterParts } from '@/pages/channel/tiktok/hooks/use-chapter-parts'
import { useOpenRound } from '@/pages/channel/tiktok/hooks/use-open-round'
import { SCRIPT_ID } from '@/pages/channel/tiktok/utils/page-parts'
import { ANALYSIS_NOT_FOUND_CODE } from '@/pages/channel/utils/channel-error-codes'

export function TiktokChannelPage() {
  const { projectId = '' } = useParams()
  const channelRequest = useChannelData({ projectId, channel: Channel.TIKTOK, enabled: true })
  const competitorsRequest = useCompetitorsData(projectId)
  const roundsRequest = useTiktokRoundsData(projectId)
  const { state: chapters } = useChapterParts(projectId, roundsRequest.state.data ?? [])
  const { round: openRound } = useOpenRound(projectId, roundsRequest.state.data ?? []).state
  const [isScriptOpen, setIsScriptOpen] = useState(false)

  function handleOpenScript() {
    flushSync(() => setIsScriptOpen(true))
    scrollToSection(SCRIPT_ID)
  }

  function handleToggleScript() {
    setIsScriptOpen(!isScriptOpen)
  }

  if (!channelRequest.state.isFetched || !competitorsRequest.state.isFetched || !roundsRequest.state.isFetched) {
    return <ChannelLoading />
  }

  const { error } = channelRequest.state
  const rounds = roundsRequest.state.data
  const isNotCollected = error instanceof ApiError && error.code === ANALYSIS_NOT_FOUND_CODE

  if (!rounds) {
    return (
      <TiktokFrame projectId={projectId}>
        <TiktokPageContent>
          <RoundError
            message="Não foi possível carregar a pesquisa do TikTok."
            onRetry={() => roundsRequest.actions.refetch()}
          />
        </TiktokPageContent>
      </TiktokFrame>
    )
  }

  const hasRounds = rounds.length > 0

  return (
    <TiktokFrame projectId={projectId}>
      <div className={cn(hasRounds && 'pb-5')}>
        <TiktokResearchSteps hasRounds={hasRounds} openRound={openRound} onOpenScript={handleOpenScript} />
      </div>
      {hasRounds && (
        <TopNav items={chapters.parts}>
          <RoundSwitch rounds={rounds} />
        </TopNav>
      )}
      <TiktokPageContent>
        {hasRounds ? (
          <>
            {openRound && <RoundScripts data={openRound.data} isOpen={isScriptOpen} onToggle={handleToggleScript} />}
            <RoundContent rounds={rounds} />
          </>
        ) : (
          <StartContent isNotCollected={isNotCollected} isScriptOpen={isScriptOpen} onToggleScript={handleToggleScript} />
        )}
      </TiktokPageContent>
    </TiktokFrame>
  )
}
