import { XSeal } from '@/pages/x/components/common/x-seal'
import { XOverviewSection } from '@/pages/x/components/overview/x-overview-section'
import { XPromiseRow } from '@/pages/x/components/overview/x-promise-row'
import { useXRound } from '@/pages/x/contexts/x-round-context'

export function XPromises() {
  const { round } = useXRound()

  return (
    <XOverviewSection
      title="O que cada um promete"
      seal={<XSeal kind="reading" />}
      note="clique para ver os posts que provam"
      lead={round.synthesis?.promiseGap}
    >
      <div className="min-w-0 rounded-3 bg-card text-[13px] shadow-1">
        <div
          aria-hidden
          className="hidden gap-x-3 border-b border-line py-2 pr-3.5 pl-[2.375rem] text-xs font-semibold text-ink-3 sm:grid sm:grid-cols-[1fr_2fr_1.5fr_1.5fr]"
        >
          <span>Concorrente</span>
          <span>Promessa</span>
          <span>Com quem fala</span>
          <span>Como prova</span>
        </div>
        <div>
          {round.expectedCompetitors.map((competitor) => (
            <XPromiseRow key={competitor.name} name={competitor.name} />
          ))}
        </div>
      </div>
    </XOverviewSection>
  )
}
