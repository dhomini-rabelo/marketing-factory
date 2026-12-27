import { useState } from 'react'
import type { TiktokConclusion } from '@/api/models/tiktok-round-data'
import { ConclusionEvidences } from '@/pages/channel/tiktok/components/chapters/summary/conclusion-evidences'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { UNCONFIRMED_ACCOUNT } from '@/pages/channel/tiktok/utils/describe-readings'
import { goToChapter } from '@/pages/channel/tiktok/utils/go-to-chapter'
import { MARKET_LABELS } from '@/pages/channel/tiktok/utils/markets'
import { listChapterParts } from '@/pages/channel/tiktok/utils/page-parts'
import { listCitedUnconfirmed } from '@/pages/channel/tiktok/utils/unconfirmed-accounts'

export function ConclusionCard({ position, conclusion }: { position: number; conclusion: TiktokConclusion }) {
  const [isOpen, setIsOpen] = useState(false)
  const { data } = useTiktokRound().round
  const citedAccounts = listCitedUnconfirmed(data, conclusion)
  const chapters = listChapterParts(data).filter(({ id }) => conclusion.evidences.some((evidence) => evidence.chapterId === id))

  return (
    <li className="grid gap-2 rounded-3 bg-card p-3.5 shadow-1">
      <div className="grid grid-cols-[24px_minmax(0,1fr)] gap-2">
        <span className="font-brand text-[18px] font-extrabold text-brand">{position}</span>
        <div className="grid gap-1.5">
          <p className="text-[14.5px] font-semibold leading-snug">{conclusion.text}</p>
          {citedAccounts.map(({ item, owner, account }) => (
            <p key={item} className="text-[12px] font-bold text-ink-2">
              {`cita ${owner.brand} (@${account}) · ${UNCONFIRMED_ACCOUNT}`}
            </p>
          ))}
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-ink-2">
            <span className="rounded-full bg-ink px-2 py-0.5 text-[10.5px] font-bold text-card">
              {conclusion.markets.map((market) => MARKET_LABELS[market]).join(' e ')}
            </span>
            <span>certeza {conclusion.certainty}</span>
            <span>· ver no capítulo:</span>
            {chapters.map(({ id, label }) => (
              <button key={id} type="button" className="font-bold text-brand" onClick={() => goToChapter(id)}>
                {label}
              </button>
            ))}
            <button
              type="button"
              aria-expanded={isOpen}
              className="font-bold text-brand"
              onClick={() => setIsOpen((current) => !current)}
            >
              · {conclusion.evidences.length} evidências {isOpen ? '▾' : '▸'}
            </button>
          </p>
        </div>
      </div>
      {isOpen && <ConclusionEvidences evidences={conclusion.evidences} />}
    </li>
  )
}
