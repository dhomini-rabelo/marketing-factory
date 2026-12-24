import type { XAgendaItem } from '@/api/models/x-round-document'
import { cn } from '@/layout/utils/styles'
import { XReason } from '@/pages/x/components/common/x-reason'
import { X_AGENDA_COLUMNS_CLASS_NAME } from '@/pages/x/components/overview/x-agenda-class-names'
import { XAgendaRow } from '@/pages/x/components/overview/x-agenda-row'
import { XSpacesPart } from '@/pages/x/components/overview/x-spaces-part'

type XAgendaProps = {
  agenda: XAgendaItem[]
}

export function XAgenda({ agenda = [] }: XAgendaProps) {
  return (
    <XSpacesPart title="Pautas, em ordem">
      {agenda.length === 0 && <XReason field="agenda" />}
      {agenda.length > 0 && (
        <div className="min-w-0 rounded-3 bg-card text-[13px] shadow-1">
          <div
            aria-hidden
            className={cn(
              'hidden border-b border-line py-2 pr-3.5 pl-[2.375rem] text-xs font-semibold text-ink-3 sm:grid',
              X_AGENDA_COLUMNS_CLASS_NAME,
            )}
          >
            <span>#</span>
            <span>Pauta</span>
            <span>Formato</span>
            <span>Abertura</span>
            <span>Prova</span>
          </div>
          <div>
            {agenda.map((item, index) => (
              <XAgendaRow key={index} item={item} position={index + 1} />
            ))}
          </div>
        </div>
      )}
    </XSpacesPart>
  )
}
