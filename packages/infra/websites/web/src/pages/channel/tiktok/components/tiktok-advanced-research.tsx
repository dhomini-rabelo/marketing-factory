import { useParams } from 'react-router'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useTiktokRoundsData } from '@/layout/hooks/api/use-tiktok-rounds-data'
import { ChapterNav } from '@/layout/components/research/chapter-nav'
import { ResearchMaterialSection } from '@/layout/components/research/research-material-section'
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
import { useChapterParts } from '@/pages/channel/tiktok/hooks/use-chapter-parts'
import { useOpenRound } from '@/pages/channel/tiktok/hooks/use-open-round'
import { useTiktokScript } from '@/pages/channel/tiktok/hooks/use-tiktok-script'

export function TiktokAdvancedResearch() {
  const { projectId = '' } = useParams()
  const competitorsRequest = useCompetitorsData(projectId)
  const roundsRequest = useTiktokRoundsData(projectId)
  const { state: chapters } = useChapterParts(projectId, roundsRequest.state.data ?? [])
  const { round: openRound } = useOpenRound(projectId, roundsRequest.state.data ?? []).state
  const { state: script, actions: scriptActions } = useTiktokScript()

  if (!competitorsRequest.state.isFetched || !roundsRequest.state.isFetched) {
    return (
      <TiktokFrame>
        <ChannelLoading />
      </TiktokFrame>
    )
  }

  const rounds = roundsRequest.state.data

  if (!rounds) {
    return (
      <TiktokFrame>
        <RoundError
          message="Não foi possível carregar a pesquisa do TikTok."
          onRetry={() => roundsRequest.actions.refetch()}
        />
      </TiktokFrame>
    )
  }

  const hasRounds = rounds.length > 0

  return (
    <TiktokFrame>
      <div className={cn(hasRounds && 'pb-5')}>
        <TiktokResearchSteps hasRounds={hasRounds} openRound={openRound} onOpenScript={scriptActions.open} />
      </div>
      {hasRounds && (
        <ChapterNav chapters={chapters.parts.map(({ id, label }) => ({ anchor: id, label }))} gutter="fluid">
          <RoundSwitch rounds={rounds} />
        </ChapterNav>
      )}
      <TiktokPageContent>
        {hasRounds ? (
          <>
            {openRound && <RoundScripts data={openRound.data} isOpen={script.isOpen} onToggle={scriptActions.toggle} />}
            <RoundContent rounds={rounds} />
          </>
        ) : (
          <StartContent isScriptOpen={script.isOpen} onToggleScript={scriptActions.toggle} />
        )}
        <ResearchMaterialSection projectId={projectId} research="tiktok" />
      </TiktokPageContent>
    </TiktokFrame>
  )
}
