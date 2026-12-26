import { ContentMarketReading } from '@/pages/channel/tiktok/components/chapters/content/content-market-reading'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { ExampleLine } from '@/pages/channel/tiktok/components/shared/example-line'
import { MarketPair } from '@/pages/channel/tiktok/components/shared/market-pair'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { listAnnotatedItems } from '@/pages/channel/tiktok/utils/annotated-items'
import { MARKETS } from '@/pages/channel/tiktok/utils/markets'

export function ContentReading() {
  const { round } = useTiktokRound()
  const evidences = MARKETS.flatMap((market) => listAnnotatedItems(round.data, market)).map((item) => item.evidence)

  return (
    <ChapterPart id="leitura" title="Leitura curta">
      <ExampleLine evidences={evidences}>
        leitura escrita sobre anúncios e vídeos inventados, para mostrar o formato da tela.
      </ExampleLine>
      <MarketPair title="Leitura do mercado">
        {(market) => <ContentMarketReading reading={round.data.content.readings[market]} />}
      </MarketPair>
    </ChapterPart>
  )
}
