import { CreatorsFrequencyBoard } from '@/pages/channel/tiktok/components/chapters/creators/creators-frequency-board'
import { describeFrequencyFinding } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-frequency'
import { UGC_NOT_SEARCHED } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { FindingLine } from '@/pages/channel/tiktok/components/shared/finding-line'
import type { BrandUgc } from '@/pages/channel/tiktok/utils/brand-ugc'
import { joinNames } from '@/pages/channel/tiktok/utils/number-format'
import { buildUgcCalendar } from '@/pages/channel/tiktok/utils/ugc-months'
import { VIDEO_ORIGINS } from '@/pages/channel/tiktok/utils/video-origin'

export function CreatorsFrequency({ brands }: { brands: BrandUgc[] }) {
  const calendar = buildUgcCalendar(brands)
  const unsearched = brands
    .filter((brand) => brand.searches.length === 0)
    .map((brand) => brand.brand)

  return (
    <ChapterPart
      id="criadores-frequencia"
      title="Vídeos de terceiros por mês"
      note="quantos vídeos de outras pessoas saem sobre cada marca"
    >
      {calendar ? (
        <>
          <FindingLine>{describeFrequencyFinding(brands, calendar)}</FindingLine>
          {VIDEO_ORIGINS.map((origin) => (
            <CreatorsFrequencyBoard key={origin} brands={brands} origin={origin} calendar={calendar} />
          ))}
          {unsearched.length > 0 && (
            <p className="text-[12px] text-ink-3">Sem busca salva: {joinNames(unsearched)}.</p>
          )}
        </>
      ) : (
        <FindingLine>
          <span className="italic text-attention">{UGC_NOT_SEARCHED}</span>
        </FindingLine>
      )}
    </ChapterPart>
  )
}
