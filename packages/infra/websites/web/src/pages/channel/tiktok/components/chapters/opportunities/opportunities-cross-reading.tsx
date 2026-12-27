import { OpportunitiesCrossReadingTable } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-cross-reading-table'
import { ExampleLine } from '@/pages/channel/tiktok/components/shared/example-line'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { listAnnotatedItems } from '@/pages/channel/tiktok/utils/annotated-items'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { MARKETS } from '@/pages/channel/tiktok/utils/markets'
import { isExample } from '@/pages/channel/tiktok/utils/round-values'

const ALL_EXAMPLE_TEXT = 'Os anúncios e vídeos anotados são de exemplo.'
const PART_EXAMPLE_TEXT = 'Parte dos anúncios e vídeos anotados é de exemplo.'

export function OpportunitiesCrossReading() {
  const { round } = useTiktokRound()
  const annotationEvidences = MARKETS.flatMap((market) => listAnnotatedItems(round.data, market)).map(
    (item) => item.evidence,
  )
  const isPartlyReal = readTiktokPages(round.data) !== null && !annotationEvidences.every(isExample)

  return (
    <>
      {MARKETS.map((market) => (
        <OpportunitiesCrossReadingTable key={market} market={market} />
      ))}
      <p className="text-[12px] text-ink-2">Não aparecer nos itens anotados não prova que faltem vídeos no TikTok.</p>
      <ExampleLine evidences={annotationEvidences}>
        {isPartlyReal ? PART_EXAMPLE_TEXT : ALL_EXAMPLE_TEXT}
      </ExampleLine>
    </>
  )
}
