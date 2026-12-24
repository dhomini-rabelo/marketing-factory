import { XDetails } from '@/pages/x/components/common/x-details'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { formatXCount } from '@/pages/x/utils/format-x-number'
import type { XCollectionEntry } from '@/pages/x/utils/x-collection'
import { X_STAGE_LABELS } from '@/pages/x/utils/x-labels'
import { getXMissingFieldLabel } from '@/pages/x/utils/x-limits'
import { explainXMissing } from '@/pages/x/utils/x-missing-reason'

type XCollectionEntryDetailsProps = {
  entry: XCollectionEntry
}

export function XCollectionEntryDetails({ entry }: XCollectionEntryDetailsProps) {
  const { label, collectedAt, limits, openStages } = entry
  const missing = limits?.missing ?? []
  const hasNothingDeclared = !limits?.notes && missing.length === 0 && openStages.length === 0

  return (
    <XDetails
      summary={
        <span className="[overflow-wrap:anywhere]">
          <span className="font-semibold">{label}</span>
          <span className="text-ink-2">
            {' '}
            · {limits ? 'lido' : 'escrita'} em {formatXDate(collectedAt)}
            {limits && ` · posts vistos: ${formatXCount(limits.postsSeen)}`}
          </span>
        </span>
      }
    >
      {limits?.notes && <p>{limits.notes}</p>}
      {missing.length > 0 && (
        <ul aria-label={`Lacunas: ${label}`} className="grid gap-1.5 [overflow-wrap:anywhere]">
          {missing.map((item, index) => (
            <li key={index}>
              {getXMissingFieldLabel(item.field)}: {item.reason}
            </li>
          ))}
        </ul>
      )}
      {openStages.length > 0 && (
        <ul aria-label={`Etapas não terminadas: ${label}`} className="grid gap-1.5">
          {openStages.map(({ stage, status }) => (
            <li key={stage}>
              {X_STAGE_LABELS[stage]}: {explainXMissing({ field: stage, stage: status })}
            </li>
          ))}
        </ul>
      )}
      {hasNothingDeclared && <p className="text-ink-2">Sem notas, lacunas ou etapas em aberto</p>}
    </XDetails>
  )
}
