import type { TiktokChapterOpening } from '@/api/models/tiktok-round-data'
import { ChapterShortcuts, type ChapterShortcut } from '@/pages/channel/tiktok/components/shared/chapter-shortcuts'
import { OpeningUnknowns } from '@/pages/channel/tiktok/components/shared/opening-unknowns'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import { MARKET_LABELS, MARKETS } from '@/pages/channel/tiktok/utils/markets'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

type ChapterOpeningProps = {
  opening: TiktokChapterOpening | null
  shortcuts: ChapterShortcut[]
}

export function ChapterOpening({ opening, shortcuts }: ChapterOpeningProps) {
  const { round } = useTiktokRound()
  const absence = describeWebAbsence(round)
  const comesFromReadPages = round.data.web.pages.some((page) => page.opened)
  return (
    <div className="grid gap-3 rounded-3 bg-card p-4 shadow-1">
      {opening ? (
        <>
          <p className="flex flex-wrap items-center gap-2">
            <span className="text-[15px] font-bold">{opening.question}</span>
            {comesFromReadPages && <SourceMark kind="web" />}
          </p>
          <div className="grid grid-cols-2 gap-4">
            {MARKETS.map((market) => (
              <div key={market} className="border-l-4 border-brand pl-3">
                <p className="text-[11px] font-bold uppercase text-ink-3">{MARKET_LABELS[market]}</p>
                <p className="text-[16px] font-semibold leading-snug">{opening.answers[market]}</p>
              </div>
            ))}
          </div>
          <p className="text-[12.5px] text-ink-2">
            <b className="text-ink">Certeza {opening.certainty}.</b> {opening.certaintyReason}
          </p>
          <OpeningUnknowns unknowns={opening.unknowns} />
        </>
      ) : (
        <p className="text-[12.5px] font-semibold text-attention">{absence}</p>
      )}
      <ChapterShortcuts label={opening ? `Partes: ${opening.question}` : 'Partes do capítulo'} shortcuts={shortcuts} />
    </div>
  )
}
