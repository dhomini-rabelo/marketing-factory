import type { XAgendaItem } from '@/api/models/x-round-document'
import { cn } from '@/layout/utils/styles'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XProofList } from '@/pages/x/components/common/x-proof-list'
import { XReason } from '@/pages/x/components/common/x-reason'
import { X_AGENDA_COLUMNS_CLASS_NAME } from '@/pages/x/components/overview/x-agenda-class-names'
import { X_FORMAT_LABELS, X_OPENING_LABELS } from '@/pages/x/utils/x-labels'

type XAgendaRowProps = {
  item: XAgendaItem
  position: number
}

export function XAgendaRow({ item, position }: XAgendaRowProps) {
  const proofs = item.evidence.length

  return (
    <XDetails
      summary={
        <span
          className={cn(
            'inline-grid w-[calc(100%-1.5rem)] align-top [overflow-wrap:anywhere]',
            X_AGENDA_COLUMNS_CLASS_NAME,
          )}
        >
          <span className="text-ink-2">
            <span className="text-xs text-ink-3 sm:sr-only">#: </span>
            <span>{position}</span>
          </span>
          <span>
            <span className="text-xs text-ink-3 sm:sr-only">Pauta: </span>
            <span className="font-semibold">{item.title}</span>
            <span className="block text-ink-2">Deu certo se: {item.successSignal}</span>
          </span>
          <span>
            <span className="text-xs text-ink-3 sm:sr-only">Formato: </span>
            <span>
              {X_FORMAT_LABELS[item.format]},{' '}
              {item.durationSeconds === null ? 'sem duração' : `${item.durationSeconds} s`}
            </span>
          </span>
          <span>
            <span className="text-xs text-ink-3 sm:sr-only">Abertura: </span>
            <span>{X_OPENING_LABELS[item.opening]}</span>
          </span>
          <span className="text-brand">
            <span className="text-xs text-ink-3 sm:sr-only">Prova: </span>
            <span>
              {proofs === 0 ? 'sem prova' : `${proofs} ${proofs === 1 ? 'prova' : 'provas'}`}
            </span>
          </span>
        </span>
      }
    >
      {proofs === 0 && <XReason field="evidence" />}
      <XProofList evidence={item.evidence} />
    </XDetails>
  )
}
