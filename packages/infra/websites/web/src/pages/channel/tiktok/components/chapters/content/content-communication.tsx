import { TiktokMarket, TiktokYesNo, type TiktokRoundData } from '@/api/models/tiktok-round-data'
import { ContentOnScreenTexts } from '@/pages/channel/tiktok/components/chapters/content/content-on-screen-texts'
import { ContentUnconfirmedNote } from '@/pages/channel/tiktok/components/chapters/content/content-unconfirmed-note'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { ExampleLine } from '@/pages/channel/tiktok/components/shared/example-line'
import { MarketPair } from '@/pages/channel/tiktok/components/shared/market-pair'
import { TallyList } from '@/pages/channel/tiktok/components/shared/tally-list'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { listAnnotatedItems } from '@/pages/channel/tiktok/utils/annotated-items'
import { MARKETS } from '@/pages/channel/tiktok/utils/markets'
import { spreadExamples } from '@/pages/channel/tiktok/utils/spread-examples'
import { tallySheets, type TallyKey } from '@/pages/channel/tiktok/utils/tally-sheets'

const HUMOR_LABELS = { [TiktokYesNo.YES]: 'com humor', [TiktokYesNo.NO]: 'sem humor' }
const VISIBLE_ROWS = 3
const OPENINGS_PER_TONE = 3
const SPREAD_KEYS = ['tone', 'humor', 'speaker', 'pain', 'promise', 'callToAction'] satisfies TallyKey[]

function tallyCommunication(data: TiktokRoundData, market: TiktokMarket) {
  const items = listAnnotatedItems(data, market)
  const [tone, humor, speaker, pain, promise, callToAction] = spreadExamples(
    SPREAD_KEYS.map((key) => tallySheets(items, key)),
    VISIBLE_ROWS,
  )

  return { tone, humor, speaker, pain, promise, callToAction, onScreenText: tallySheets(items, 'onScreenText') }
}

export function ContentCommunication() {
  const { round } = useTiktokRound()
  const tallies = {
    [TiktokMarket.BRAZIL]: tallyCommunication(round.data, TiktokMarket.BRAZIL),
    [TiktokMarket.ABROAD]: tallyCommunication(round.data, TiktokMarket.ABROAD),
  }
  const evidences = MARKETS.flatMap((market) => listAnnotatedItems(round.data, market).map((item) => item.evidence))
  const options = { visibleRows: VISIBLE_ROWS }

  return (
    <ChapterPart
      id="comunicacao"
      title="Comunicação"
      note="como a categoria fala: cada contagem com uma frase de abertura literal"
    >
      <ExampleLine evidences={evidences}>frases, marcas e contagens inventadas, para mostrar o formato da tela.</ExampleLine>
      <ContentUnconfirmedNote />
      <MarketPair title="Aberturas por tom">
        {(market) => <TallyList tally={tallies[market].tone} options={{ ...options, quotes: OPENINGS_PER_TONE }} />}
      </MarketPair>
      <MarketPair title="Humor e quem fala">
        {(market) => (
          <>
            <TallyList title="Humor" tally={tallies[market].humor} options={{ ...options, labels: HUMOR_LABELS }} />
            <TallyList title="Quem fala" tally={tallies[market].speaker} options={options} />
          </>
        )}
      </MarketPair>
      <MarketPair title="Dores">
        {(market) => <TallyList tally={tallies[market].pain} options={{ ...options, flagsSeenOnce: true }} />}
      </MarketPair>
      <MarketPair title="Promessas">
        {(market) => <TallyList tally={tallies[market].promise} options={{ ...options, flagsSeenOnce: true }} />}
      </MarketPair>
      <MarketPair title="Chamadas">
        {(market) => <TallyList tally={tallies[market].callToAction} options={options} />}
      </MarketPair>
      <MarketPair title="Textos na tela">
        {(market) => <ContentOnScreenTexts tally={tallies[market].onScreenText} />}
      </MarketPair>
      <p className="text-[11.5px] text-ink-3">Anúncio não prova resultado de vídeo comum.</p>
    </ChapterPart>
  )
}
