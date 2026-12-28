import { CreatorsTypesList } from '@/pages/tiktok/components/chapters/creators/creators-types-list'
import { ExampleLine } from '@/pages/tiktok/components/shared/example-line'
import { MarketPair } from '@/pages/tiktok/components/shared/market-pair'
import { useTiktokRound } from '@/pages/tiktok/contexts/tiktok-round-context'
import { CollectedPart, explainEmpty } from '@/pages/tiktok/utils/empty-reason'

export function CreatorsTypes() {
  const { round } = useTiktokRound()
  const { fromTool } = round.data.creators
  const evidences = fromTool.flatMap((creator) => [creator.evidence, creator.video.evidence])

  return (
    <>
      <ExampleLine evidences={evidences}>contagens e falas tiradas dos perfis e vídeos de exemplo.</ExampleLine>
      <MarketPair title="Tipos">
        {(market) => {
          const creators = fromTool.filter((creator) => creator.market === market)

          if (creators.length > 0) return <CreatorsTypesList creators={creators} />

          return (
            <p className="text-[13px] text-ink-2">
              {explainEmpty(round.data, { part: CollectedPart.CREATORS, market })}
            </p>
          )
        }}
      </MarketPair>
    </>
  )
}
