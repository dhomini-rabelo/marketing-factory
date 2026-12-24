import type { XAgendaItem } from '@/api/models/x-round-document'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XProofList } from '@/pages/x/components/common/x-proof-list'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XSpacesPart } from '@/pages/x/components/overview/x-spaces-part'
import { X_FORMAT_LABELS, X_OPENING_LABELS } from '@/pages/x/utils/x-labels'

type XAgendaProps = {
  agenda: XAgendaItem[]
}

export function XAgenda({ agenda = [] }: XAgendaProps) {
  return (
    <XSpacesPart title="Pautas, em ordem">
      {agenda.length === 0 && <XReason field="agenda" />}
      {agenda.length > 0 && (
        <div className="min-w-0 rounded-3 bg-card text-[13px] shadow-1">
          {agenda.map((item, index) => (
            <XDetails
              key={index}
              summary={
                <span className="[overflow-wrap:anywhere]">
                  <span className="font-semibold">
                    {index + 1}. {item.title}
                  </span>
                  <span className="block text-ink-2">
                    {X_FORMAT_LABELS[item.format]} ·{' '}
                    {item.durationSeconds === null ? 'sem duração' : `${item.durationSeconds} s`} ·
                    abertura: {X_OPENING_LABELS[item.opening]}
                  </span>
                  <span className="block">Deu certo se: {item.successSignal}</span>
                </span>
              }
            >
              {item.evidence.length === 0 && <XReason field="evidence" />}
              <XProofList evidence={item.evidence} />
            </XDetails>
          ))}
        </div>
      )}
    </XSpacesPart>
  )
}
