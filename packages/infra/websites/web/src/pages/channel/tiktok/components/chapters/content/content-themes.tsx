import { TiktokStatementKind } from '@/api/models/tiktok-round-data'
import { ContentHashtags } from '@/pages/channel/tiktok/components/chapters/content/content-hashtags'
import { ContentSearchedThemes } from '@/pages/channel/tiktok/components/chapters/content/content-searched-themes'
import { ContentUnconfirmedNote } from '@/pages/channel/tiktok/components/chapters/content/content-unconfirmed-note'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { ExampleLine } from '@/pages/channel/tiktok/components/shared/example-line'
import { KindChip } from '@/pages/channel/tiktok/components/shared/kind-chip'
import { MarketPair } from '@/pages/channel/tiktok/components/shared/market-pair'
import { TallyList } from '@/pages/channel/tiktok/components/shared/tally-list'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { listAnnotatedItems } from '@/pages/channel/tiktok/utils/annotated-items'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { MARKETS } from '@/pages/channel/tiktok/utils/markets'
import { isMissing } from '@/pages/channel/tiktok/utils/round-values'
import { tallySheets } from '@/pages/channel/tiktok/utils/tally-sheets'

export function ContentThemes() {
  const { round } = useTiktokRound()
  const { themes, hashtags } = round.data.content
  const showsHashtags = readTiktokPages(round.data) === null || MARKETS.some((market) => hashtags[market].length > 0)
  const evidences = MARKETS.flatMap((market) => {
    const searched = themes[market]

    return [
      ...listAnnotatedItems(round.data, market),
      ...(isMissing(searched) ? [] : searched),
      ...hashtags[market],
    ].map((entry) => entry.evidence)
  })

  return (
    <ChapterPart id="temas" title="Temas" note="Brasil e exterior separados; nenhum total soma os dois">
      <ExampleLine evidences={evidences}>
        {showsHashtags ? 'temas, contagens, buscas e hashtags' : 'temas, contagens e buscas'} inventados, para mostrar o
        formato da tela.
      </ExampleLine>
      <MarketPair title="Temas nos anúncios e vídeos anotados">
        {(market) => (
          <TallyList
            tally={tallySheets(listAnnotatedItems(round.data, market), 'theme')}
            options={{ flagsSeenOnce: true }}
          />
        )}
      </MarketPair>
      <p className="flex items-center gap-1.5 text-[11.5px] text-ink-3">
        <KindChip kind={TiktokStatementKind.HYPOTHESIS} /> O tema de cada anúncio ou vídeo foi proposto pelo Claude a
        partir da ficha.
      </p>
      <ContentUnconfirmedNote />
      <ContentSearchedThemes />
      {showsHashtags && (
        <MarketPair title="Hashtags em alta">{(market) => <ContentHashtags market={market} />}</MarketPair>
      )}
    </ChapterPart>
  )
}
