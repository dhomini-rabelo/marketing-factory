import { useParams } from 'react-router'
import { ApiError } from '@/api/client'
import { Channel } from '@/api/models/channel-analysis'
import { useChannelData } from '@/layout/hooks/api/use-channel-data'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useTiktokRoundsData } from '@/layout/hooks/api/use-tiktok-rounds-data'
import { ChannelLoading } from '@/pages/channel/components/channel-loading'
import { InitialResearchContent } from '@/pages/channel/tiktok/components/initial-research-content'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { RoundStatus } from '@/pages/channel/tiktok/components/round-status'
import { ScriptBlockTable } from '@/pages/channel/tiktok/components/script-block-table'
import { StartOffer } from '@/pages/channel/tiktok/components/start-offer'
import { TiktokStartSection } from '@/pages/channel/tiktok/components/start/tiktok-start-section'
import { TiktokFrame } from '@/pages/channel/tiktok/components/tiktok-frame'
import { SCRIPT_BLOCKS } from '@/pages/channel/tiktok/utils/script-blocks'
import { ANALYSIS_NOT_FOUND_CODE } from '@/pages/channel/utils/channel-error-codes'

const START_ID = 'entrega'
const SCRIPT_ID = 'roteiro'
const INITIAL_RESEARCH_ID = 'inicial'

const SHORT_LABELS: Record<string, string> = { 'Biblioteca Comercial': 'Biblioteca' }

const BLOCK_SECTIONS = SCRIPT_BLOCKS.map((block, index) => ({
  id: `bloco-${index + 1}`,
  label: SHORT_LABELS[block.title] ?? block.title,
  note: `bloco ${index + 1} · ${block.queries.length} consultas; abra a linha para ver o modelo do que anotar`,
  block,
}))

const PARTS = [
  { id: START_ID, label: 'Começo' },
  { id: SCRIPT_ID, label: 'Roteiro' },
  ...BLOCK_SECTIONS,
  { id: INITIAL_RESEARCH_ID, label: 'Pesquisa inicial' },
]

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

  return (
    <TiktokFrame
      projectId={projectId}
      analysis={isNotCollected ? undefined : analysis}
      competitors={competitorsRequest.state.data?.competitors ?? []}
      items={PARTS}
      status={<RoundStatus rounds={rounds} onRetry={() => roundsRequest.actions.refetch()} />}
    >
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
    </TiktokFrame>
  )
}
