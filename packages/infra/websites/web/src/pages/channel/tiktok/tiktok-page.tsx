import { useParams } from 'react-router'
import { ApiError } from '@/api/client'
import { Channel } from '@/api/models/channel-analysis'
import { useChannelData } from '@/layout/hooks/api/use-channel-data'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useTiktokRoundsData } from '@/layout/hooks/api/use-tiktok-rounds-data'
import { ChannelLoading } from '@/pages/channel/components/channel-loading'
import { InitialResearchContent } from '@/pages/channel/tiktok/components/initial-research-content'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { RoundContent } from '@/pages/channel/tiktok/components/round/round-content'
import { RoundError } from '@/pages/channel/tiktok/components/round/round-error'
import { RoundScripts } from '@/pages/channel/tiktok/components/round/round-scripts'
import { RoundSwitch } from '@/pages/channel/tiktok/components/round/round-switch'
import { ScriptBlockTable } from '@/pages/channel/tiktok/components/script-block-table'
import { StartOffer } from '@/pages/channel/tiktok/components/start-offer'
import { TiktokStartSection } from '@/pages/channel/tiktok/components/start/tiktok-start-section'
import { TiktokFrame } from '@/pages/channel/tiktok/components/tiktok-frame'
import { TiktokPageContent } from '@/pages/channel/tiktok/components/tiktok-page-content'
import { TopNav } from '@/pages/channel/tiktok/components/top-nav'
import { useChapterParts } from '@/pages/channel/tiktok/hooks/use-chapter-parts'
import { useOpenRound } from '@/pages/channel/tiktok/hooks/use-open-round'
import { PAGES_RESEARCH_SCRIPT } from '@/pages/channel/tiktok/utils/build-research-script'
import {
  BLOCK_SECTIONS,
  INITIAL_RESEARCH_ID,
  SCRIPT_ID,
  START_ID,
  START_PARTS,
} from '@/pages/channel/tiktok/utils/page-parts'
import { ANALYSIS_NOT_FOUND_CODE } from '@/pages/channel/utils/channel-error-codes'

export function TiktokChannelPage() {
  const { projectId = '' } = useParams()
  const channelRequest = useChannelData({ projectId, channel: Channel.TIKTOK, enabled: true })
  const competitorsRequest = useCompetitorsData(projectId)
  const roundsRequest = useTiktokRoundsData(projectId)
  const { state: chapters } = useChapterParts(projectId, roundsRequest.state.data ?? [])
  const { round: openRound } = useOpenRound(projectId, roundsRequest.state.data ?? []).state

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
      <TopNav items={hasRounds ? chapters.parts : START_PARTS}>
        {hasRounds ? <RoundSwitch rounds={rounds} /> : <span className="text-ink-3">ainda sem rodada</span>}
      </TopNav>
      <TiktokPageContent>
        {hasRounds ? (
          <>
            <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
              <TiktokStartSection id={START_ID} rounds={rounds} openRound={openRound?.data} />
              {openRound && <RoundScripts data={openRound.data} />}
            </div>
            <RoundContent rounds={rounds} />
          </>
        ) : (
          <>
            <TiktokStartSection id={START_ID} rounds={rounds} />
            <ResearchSection id={SCRIPT_ID} title="Roteiro">
              <StartOffer />
            </ResearchSection>
            {BLOCK_SECTIONS.map(({ id, note, block }) => (
              <ResearchSection key={id} id={id} title={block.title} note={note}>
                <ScriptBlockTable block={block} script={PAGES_RESEARCH_SCRIPT} />
              </ResearchSection>
            ))}
            <ResearchSection id={INITIAL_RESEARCH_ID} title="Pesquisa inicial" note="a nota e os achados do canal, como hoje">
              <InitialResearchContent projectId={projectId} isNotCollected={isNotCollected} />
            </ResearchSection>
          </>
        )}
      </TiktokPageContent>
    </TiktokFrame>
  )
}
