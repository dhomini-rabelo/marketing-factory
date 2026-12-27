import { useState } from 'react'
import type { XConclusion } from '@/api/models/x-round-document'
import { ChapterOpeningCard } from '@/layout/components/research/chapter-opening-card'
import type { ChapterPartLink } from '@/layout/utils/research/research-scope'
import { XChapterLink } from '@/pages/x/components/common/x-chapter-link'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XProofList } from '@/pages/x/components/common/x-proof-list'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { listXChapterClaims, type XChapterClaim } from '@/pages/x/utils/x-chapter-claims'
import { describeXMissingStep, listXChapterGaps } from '@/pages/x/utils/x-chapter-gaps'
import {
  areXConclusionsUnchaptered,
  describeXCertainty,
  X_UNCHAPTERED_NOTE,
} from '@/pages/x/utils/x-conclusions'
import { type XChapterId, X_CHAPTERS } from '@/pages/x/utils/x-chapters'
import { isXGapsClosed } from '@/pages/x/utils/x-gaps'
import { toXEvidence } from '@/pages/x/utils/x-proofs'

type XChapterOpeningProps = {
  id: XChapterId
  parts?: ChapterPartLink[]
  company?: string
}

const ANSWER_CLASS_NAME = 'grid gap-1 border-l-4 border-brand pl-3 [overflow-wrap:anywhere]'

function listConclusions(id: XChapterId, conclusions: XConclusion[]): XConclusion[] {
  if (id === 'companies') {
    return []
  }

  if (id === 'overview') {
    return conclusions.slice(0, 1)
  }

  const chapter: string = id
  return conclusions.filter((conclusion) => conclusion.chapter === chapter).slice(0, 2)
}

type XConclusionAnswerProps = {
  conclusion: XConclusion
  linksToChapter: boolean
}

function XConclusionAnswer({ conclusion, linksToChapter }: XConclusionAnswerProps) {
  const [areProofsOpen, setAreProofsOpen] = useState(false)
  const count = conclusion.evidence.length
  const certainty = describeXCertainty(conclusion)

  return (
    <div className={ANSWER_CLASS_NAME}>
      <p className="text-[16px] font-semibold">{conclusion.title}</p>
      <p className="text-[13px]">{conclusion.support}</p>
      {certainty && <p className="text-[12.5px] text-ink-2">{certainty}</p>}
      <p className="text-[12.5px] text-ink-2">Limite: {conclusion.limit}</p>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {linksToChapter && conclusion.chapter && (
          <XChapterLink chapter={conclusion.chapter} />
        )}
        {count > 0 && (
          <button
            type="button"
            aria-expanded={areProofsOpen}
            className="text-[12.5px] font-semibold text-brand"
            onClick={() => setAreProofsOpen((isOpen) => !isOpen)}
          >
            Ver {count} {count === 1 ? 'prova' : 'provas'}
          </button>
        )}
      </div>
      {areProofsOpen && <XProofList evidence={conclusion.evidence} />}
    </div>
  )
}

type XClaimAnswersProps = {
  claims: XChapterClaim[]
  note: string | null
  hasProofs: boolean
}

function XClaimAnswers({ claims, note, hasProofs }: XClaimAnswersProps) {
  return (
    <>
      {claims.map((item, index) => (
        <div key={index} className={ANSWER_CLASS_NAME}>
          {item.company !== null && <p className="text-[12px] text-ink-3">{item.company}</p>}
          <p className="text-[16px] font-semibold">{item.claim}</p>
          {hasProofs && item.company !== null && item.evidenceUrls.length > 0 && (
            <XDetails summary="Ver os posts e as frases">
              <XProofList
                evidence={toXEvidence(item.evidenceUrls)}
                competitor={item.company}
              />
            </XDetails>
          )}
        </div>
      ))}
      {note !== null && <p className="text-[12.5px] text-ink-3">{note}</p>}
    </>
  )
}

export function XChapterOpening({ id, parts, company }: XChapterOpeningProps) {
  const { round } = useXRound()
  const isClosed = id === 'gaps' && isXGapsClosed(round)
  const conclusions = isClosed ? [] : listConclusions(id, round.synthesis?.conclusions ?? [])
  const claims =
    isClosed || conclusions.length > 0 ? [] : listXChapterClaims(id, round, company)

  const [onlyCompany, ...otherCompanies] = round.competitors
  const readCompanyName =
    (id === 'posts' || id === 'mentions') && otherCompanies.length === 0
      ? onlyCompany?.name
      : null

  const describeClaimsNote = () => {
    if (id === 'companies' || id === 'creators') {
      return null
    }

    if (!round.synthesis) {
      return 'Leitura de cada empresa. A conclusão do mercado entra com a síntese.'
    }

    return areXConclusionsUnchaptered(round.synthesis.conclusions)
      ? `Leitura de cada empresa. ${X_UNCHAPTERED_NOTE}`
      : 'Leitura de cada empresa. A síntese não trouxe conclusão para este capítulo.'
  }

  return (
    <ChapterOpeningCard
      question={X_CHAPTERS[id].question}
      unknowns={listXChapterGaps(id, round, company)}
      parts={parts}
    >
      {readCompanyName && (
        <p className="text-[13px] font-semibold text-ink-2">Empresa lida: {readCompanyName}</p>
      )}
      {conclusions.map((conclusion, index) => (
        <XConclusionAnswer
          key={index}
          conclusion={conclusion}
          linksToChapter={id === 'overview'}
        />
      ))}
      {claims.length > 0 && (
        <XClaimAnswers
          claims={claims}
          note={describeClaimsNote()}
          hasProofs={id === 'companies' || id === 'overview'}
        />
      )}
      {conclusions.length === 0 && claims.length === 0 && (
        <div className={ANSWER_CLASS_NAME}>
          <p className="text-[16px] font-semibold">Ainda não dá para responder.</p>
          <p className="text-[12.5px] text-ink-2">{describeXMissingStep(id, round, company)}</p>
        </div>
      )}
    </ChapterOpeningCard>
  )
}
