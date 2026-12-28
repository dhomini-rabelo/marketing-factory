import { CoverageSummary } from '@/pages/reddit/components/advanced-research/coverage-summary'
import {
  SECTION_CLASS,
  SECTION_HEADER_CLASS,
  SECTION_TITLE_CLASS,
} from '@/pages/reddit/components/advanced-research/section-class-names'
import { SegmentBlock } from '@/pages/reddit/components/blocks/segment-block'
import type { Coverage } from '@/pages/reddit/utils/research-view'

type CoverageSectionProps = {
  coverage: Coverage
}

export function CoverageSection({ coverage }: CoverageSectionProps) {
  return (
    <section id="cobertura" aria-labelledby="cobertura-titulo" className={SECTION_CLASS}>
      <header className={SECTION_HEADER_CLASS}>
        <h2 id="cobertura-titulo" className={SECTION_TITLE_CLASS}>
          Cobertura
        </h2>
        <p className="text-[12.5px] text-ink-3">o que ficou sem resposta, o que se tentou e por quê</p>
      </header>
      <CoverageSummary coverage={coverage} />
      {coverage.openParts.map((openPart) => (
        <div key={openPart.partId} className="grid grid-cols-1 gap-3">
          <h3 id={`aberto-${openPart.partId}`} className="scroll-mt-16 text-sm font-bold max-xl:scroll-mt-24">
            {openPart.partName}
          </h3>
          {openPart.segments.map((segment, index) => (
            <SegmentBlock key={index} segment={segment} />
          ))}
        </div>
      ))}
    </section>
  )
}
