import type { TiktokMarket, TiktokRoundData } from '@/api/models/tiktok-round-data'
import { AdsMarketPair } from '@/pages/channel/tiktok/components/chapters/content/ads-market-pair'
import { AdsRepetition } from '@/pages/channel/tiktok/components/chapters/content/ads-repetition'
import { AdsSheetTable } from '@/pages/channel/tiktok/components/chapters/content/ads-sheet-table'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { ExampleLine } from '@/pages/channel/tiktok/components/shared/example-line'
import { listAdItems, listAnnotatedItems, listVideoItems } from '@/pages/channel/tiktok/utils/annotated-items'
import { CollectedPart, explainEmpty } from '@/pages/channel/tiktok/utils/empty-reason'
import { MARKETS } from '@/pages/channel/tiktok/utils/markets'

export function AdsVideosSection({ data }: { data: TiktokRoundData }) {
  const evidences = MARKETS.flatMap((market) => listAnnotatedItems(data, market)).map((item) => item.evidence)
  const explainNoAds = (market: TiktokMarket) => explainEmpty(data, { part: CollectedPart.ADS, market })

  const explainNoVideos = (market: TiktokMarket) => explainEmpty(data, { part: CollectedPart.CREATORS, market })

  return (
    <ChapterPart
      id="anuncios"
      title="Anúncios e vídeos"
      note="abra a linha para ver a ficha inteira; o resultado de anúncio e o de vídeo não se comparam"
    >
      <ExampleLine evidences={evidences}>anúncios, vídeos e números inventados, para mostrar o formato da tabela.</ExampleLine>
      <p className="text-[12.5px] font-semibold">Anúncio não prova resultado de vídeo comum.</p>
      <AdsMarketPair
        title="Anúncios da categoria"
        itemsOf={(market) => listAdItems(data, market)}
        emptyTextOf={explainNoAds}
      >
        {(items) => (
          <>
            <AdsRepetition ads={items} />
            <AdsSheetTable label="Anúncios da categoria" resultLabel="Curtidas e cliques" items={items} />
          </>
        )}
      </AdsMarketPair>
      <AdsMarketPair
        title="Vídeos de criador"
        itemsOf={(market) => listVideoItems(data, market)}
        emptyTextOf={explainNoVideos}
      >
        {(items) => <AdsSheetTable label="Vídeos de criador" resultLabel="Visualizações" items={items} />}
      </AdsMarketPair>
    </ChapterPart>
  )
}
