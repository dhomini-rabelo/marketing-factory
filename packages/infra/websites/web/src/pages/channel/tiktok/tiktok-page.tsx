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
import { RoundScript } from '@/pages/channel/tiktok/components/round/round-script'
import { RoundSwitch } from '@/pages/channel/tiktok/components/round/round-switch'
import { RoundStatus } from '@/pages/channel/tiktok/components/round-status'
import { ScriptBlockTable } from '@/pages/channel/tiktok/components/script-block-table'
import { StartOffer } from '@/pages/channel/tiktok/components/start-offer'
import { TiktokStartSection } from '@/pages/channel/tiktok/components/start/tiktok-start-section'
import { TiktokFrame } from '@/pages/channel/tiktok/components/tiktok-frame'
import {
  BLOCK_SECTIONS,
  CHAPTER_PARTS,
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

  if (!channelRequest.state.isFetched || !competitorsRequest.state.isFetched || !roundsRequest.state.isFetched) {
    return <ChannelLoading />
  }

  const { data: analysis, error } = channelRequest.state
  const rounds = roundsRequest.state.data
  const isNotCollected = error instanceof ApiError && error.code === ANALYSIS_NOT_FOUND_CODE

  const hasRounds = rounds !== undefined && rounds.length > 0

  return (
    <TiktokFrame
      projectId={projectId}
      analysis={isNotCollected ? undefined : analysis}
      competitors={competitorsRequest.state.data?.competitors ?? []}
      items={hasRounds ? CHAPTER_PARTS : START_PARTS}
      status={
        hasRounds ? (
          <RoundSwitch rounds={rounds} />
        ) : (
          <RoundStatus rounds={rounds} onRetry={() => roundsRequest.actions.refetch()} />
        )
      }
    >
      {hasRounds ? (
        <>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
            <TiktokStartSection id={START_ID} rounds={rounds} />
            <RoundScript />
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
              <ScriptBlockTable block={block} />
            </ResearchSection>
          ))}
          <ResearchSection id={INITIAL_RESEARCH_ID} title="Pesquisa inicial" note="a nota e os achados do canal, como hoje">
            <InitialResearchContent projectId={projectId} isNotCollected={isNotCollected} />
          </ResearchSection>
        </>
      )}
    </TiktokFrame>
  )
}
