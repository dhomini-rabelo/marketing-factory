import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { useState } from 'react'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { ShowMoreButton } from '@/layout/components/research/show-more-button'
import { XConclusionCard } from '@/pages/x/components/overview/x-conclusion-card'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { listXChapterClaims } from '@/pages/x/utils/x-chapter-claims'
import { X_CERTAINTY_LABELS } from '@/pages/x/utils/x-labels'
import { toXEvidence } from '@/pages/x/utils/x-proofs'

const TITLE = 'Conclusões'
const MAX_CONCLUSIONS = 6
const CLAIM_CHAPTERS = ['mentions', 'people', 'posts', 'creators'] as const
const GRID_CLASS_NAME = 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3'

export function XLearned() {
  const { round } = useXRound()
  const [isExpanded, setIsExpanded] = useState(false)
  const conclusions = round.synthesis?.conclusions ?? []
  const otherConclusions = conclusions.slice(1)
  const allClaims =
    conclusions.length > 0
      ? []
      : CLAIM_CHAPTERS.flatMap((chapter) =>
          listXChapterClaims(chapter, round).map((claim) => ({ ...claim, chapter })),
        )
  const openingClaims = listXChapterClaims('overview', round)
  const claims = allClaims.filter(
    (claim) =>
      !openingClaims.some(
        (opening) => opening.company === claim.company && opening.claim === claim.claim,
      ),
  )

  const describeEmpty = () => {
    if (conclusions.length > 0) {
      return 'A única conclusão da síntese está no alto do capítulo.'
    }

    return allClaims.length > 0
      ? 'As leituras de cada empresa estão no alto do capítulo.'
      : 'Nenhuma conclusão ou leitura gravada ainda.'
  }

  const describeNote = () => {
    if (conclusions.length > 0) {
      return undefined
    }

    return round.synthesis
      ? 'A síntese não trouxe conclusões. Leitura de cada empresa.'
      : 'Leitura de cada empresa. A conclusão do mercado entra com a síntese.'
  }

  return (
    <section aria-label={TITLE}>
      <ChapterPart id="x-visao-conclusoes" title={TITLE} note={describeNote()}>
        {otherConclusions.length === 0 && claims.length === 0 && (
          <p className={X_EMPTY_CARD_CLASS_NAME}>{describeEmpty()}</p>
        )}
        <div className={GRID_CLASS_NAME}>
          {otherConclusions
            .slice(0, isExpanded ? undefined : MAX_CONCLUSIONS)
            .map((conclusion, index) => (
              <XConclusionCard
                key={index}
                number={index + 1}
                title={conclusion.title}
                chapter={conclusion.chapter}
                evidence={conclusion.evidence}
                details={[
                  conclusion.support,
                  `Certeza ${X_CERTAINTY_LABELS[conclusion.certainty]}. ${conclusion.certaintyReason}`,
                  `Limite: ${conclusion.limit}`,
                ]}
              />
            ))}
          {claims.map((claim, index) => (
            <XConclusionCard
              key={index}
              number={index + 1}
              title={claim.claim}
              company={claim.company ?? 'Criadores'}
              chapter={claim.chapter}
              evidence={toXEvidence(claim.evidenceUrls)}
            />
          ))}
        </div>
        <ShowMoreButton
          hiddenCount={Math.max(otherConclusions.length - MAX_CONCLUSIONS, 0)}
          isExpanded={isExpanded}
          onClick={() => setIsExpanded((current) => !current)}
        />
      </ChapterPart>
    </section>
  )
}
