import { XMissingReason, type XRound } from '@/api/models/x'
import { cn } from '@/layout/utils/styles'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'

type XCompanySelectorProps = {
  round: XRound
  selected: string
}

const SITUATIONS: Record<XMissingReason, { className: string; text: string }> = {
  [XMissingReason.NOT_SAVED]: { className: 'bg-[#b5b5b2]', text: 'não lida' },
  [XMissingReason.PARTIAL]: { className: 'bg-attention', text: 'parcial' },
}

export function XCompanySelector({ round, selected }: XCompanySelectorProps) {
  const { selectCompany } = useXNavigation()

  return (
    <div role="group" aria-label="Empresa" className="relative flex gap-1.5 overflow-x-auto py-1">
      {round.expectedCompetitors.map(({ name }) => {
        const reason = round.missing.competitors.find((item) => item.name === name)?.reason
        const situation = reason ? SITUATIONS[reason] : null
        const isSelected = name === selected

        return (
          <button
            key={name}
            type="button"
            aria-pressed={isSelected}
            className={cn(
              'inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold shadow-1',
              isSelected ? 'bg-ink text-white' : 'bg-card text-ink-2 hover:bg-hover',
            )}
            onClick={() => selectCompany(name)}
          >
            {name}
            {situation && (
              <>
                <span aria-hidden="true" className={cn('size-2 rounded-full', situation.className)} />
                <span className="sr-only">,</span>{' '}
                <span className="text-[12px] font-normal">{situation.text}</span>
              </>
            )}
          </button>
        )
      })}
    </div>
  )
}
