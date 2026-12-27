import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { RoundCoverage } from '@/pages/channel/tiktok/components/chapters/summary/round-coverage'
import { SummaryBrands } from '@/pages/channel/tiktok/components/chapters/summary/summary-brands'
import { SummaryConclusions } from '@/pages/channel/tiktok/components/chapters/summary/summary-conclusions'
import { WebReading } from '@/pages/channel/tiktok/components/chapters/summary/web-reading'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { ChapterOpening } from '@/pages/channel/tiktok/components/shared/chapter-opening'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { ChapterShortcuts } from '@/pages/channel/tiktok/components/shared/chapter-shortcuts'
import { CompetitorsLoadWarning } from '@/pages/channel/tiktok/components/shared/competitors-load-warning'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { listBrandReadings, readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'

const BRANDS_PART_ID = 'resumo-marcas'
const SHORTCUTS = [
  { id: 'conclusoes', label: 'Conclusões' },
  { id: 'coleta', label: 'O que foi lido' },
]

function describeBrandsTitle(total: number): string {
  if (total === 0) return 'As marcas lado a lado'
  if (total === 1) return 'A marca no TikTok'

  return `As ${total} marcas lado a lado`
}

export function SummarySection() {
  const { round, competitors, hasCompetitorsError } = useTiktokRound()
  const { summary, web } = round.data
  const study = readTiktokPages(round.data)
  const brands = study && listBrandReadings(study, competitors)
  const shortcuts = brands
    ? [{ id: BRANDS_PART_ID, label: 'Marcas lado a lado' }, ...SHORTCUTS]
    : SHORTCUTS

  return (
    <ResearchSection
      id={TiktokChapterId.SUMMARY}
      title="Resumo"
      note={brands ? 'o que os concorrentes publicam no TikTok' : undefined}
    >
      {brands && (
        <ChapterPart id={BRANDS_PART_ID} title={describeBrandsTitle(brands.length)}>
          {hasCompetitorsError && <CompetitorsLoadWarning />}
          <SummaryBrands brands={brands} />
        </ChapterPart>
      )}
      {summary.opening ? (
        <ChapterOpening opening={summary.opening} shortcuts={shortcuts} />
      ) : (
        <ChapterShortcuts label="Partes do resumo" shortcuts={shortcuts} />
      )}
      <ChapterPart id="conclusoes" title="Conclusões" note="cada uma com as evidências que a sustentam">
        <SummaryConclusions summary={summary} />
      </ChapterPart>
      <ChapterPart id="coleta" title="O que foi lido">
        <WebReading web={web} />
        <RoundCoverage />
      </ChapterPart>
    </ResearchSection>
  )
}
