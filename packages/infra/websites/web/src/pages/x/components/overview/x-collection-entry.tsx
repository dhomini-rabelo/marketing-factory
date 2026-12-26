import { XCollectionGap } from '@/pages/x/components/overview/x-collection-gap'
import { XStageStatus } from '@/api/models/x'
import { XDetails } from '@/pages/x/components/common/x-details'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { formatXCount } from '@/pages/x/utils/format-x-number'
import type { XCollectionEntry } from '@/pages/x/utils/x-collection'
import { X_STAGE_LABELS } from '@/pages/x/utils/x-labels'

type XCollectionEntryDetailsProps = {
  entry: XCollectionEntry
}

export function XCollectionEntryDetails({ entry }: XCollectionEntryDetailsProps) {
  const { label, collectedAt, limits, openStages } = entry
  const { round } = useXRound()
  const competitor = round.competitors.find((item) => item.name === label)
  const missing = (limits?.missing ?? []).filter(({ field }) => !field.startsWith('stages.'))
  const hasNothingDeclared = missing.length === 0 && openStages.length === 0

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
      {missing.length > 0 && (
        <ul aria-label={`Lacunas: ${label}`} className="grid gap-1.5 [overflow-wrap:anywhere]">
          {missing.map((item, index) => (
            <li key={index}>
              <XCollectionGap field={item.field} competitor={competitor} />
            </li>
          ))}
        </ul>
      )}
      {openStages.length > 0 && (
        <ul aria-label={`Etapas não terminadas: ${label}`} className="grid gap-1.5">
          {openStages.map(({ stage, status }) => (
            <li key={stage}>
              {X_STAGE_LABELS[stage]}:{' '}
              {status === XStageStatus.NOT_STARTED ? 'ainda não lido' : 'leitura interrompida'}
            </li>
          ))}
        </ul>
      )}
      {hasNothingDeclared && <p className="text-ink-2">Sem lacunas ou etapas em aberto</p>}
    </XDetails>
  )
}
