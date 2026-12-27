import { useState } from 'react'
import type { XEvidence } from '@/api/models/x-round-document'
import { XChapterLink } from '@/pages/x/components/common/x-chapter-link'
import { XProofList } from '@/pages/x/components/common/x-proof-list'
import type { XChapterId } from '@/pages/x/utils/x-chapters'

type XConclusionCardProps = {
  number: number
  title: string
  chapter: XChapterId | null
  evidence: XEvidence[]
  company?: string | null
  details?: string[]
}

const LINK_CLASS_NAME =
  'rounded-1 text-[12.5px] font-semibold text-brand focus-visible:outline-2 focus-visible:outline-brand'

export function XConclusionCard({
  number,
  title,
  chapter,
  evidence,
  company,
  details = [],
}: XConclusionCardProps) {
  const [areProofsOpen, setAreProofsOpen] = useState(false)
  const count = evidence.length

  return (
    <article
      aria-label={title}
      className="flex min-w-0 flex-col gap-2 rounded-3 bg-card p-4 shadow-1 [overflow-wrap:anywhere]"
    >
      <p className="text-[12px] text-ink-3">
        {number}
        {company && ` · ${company}`}
      </p>
      <h4 className="font-bold">{title}</h4>
      {details.map((detail, index) => (
        <p key={index} className="text-[13px] text-ink-2">
          {detail}
        </p>
      ))}
      <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-1">
        {chapter && <XChapterLink chapter={chapter} />}
        {count > 0 && (
          <button
            type="button"
            aria-expanded={areProofsOpen}
            className={LINK_CLASS_NAME}
            onClick={() => setAreProofsOpen((isOpen) => !isOpen)}
          >
            {count} {count === 1 ? 'prova' : 'provas'}
          </button>
        )}
      </div>
      {areProofsOpen && <XProofList evidence={evidence} />}
    </article>
  )
}
