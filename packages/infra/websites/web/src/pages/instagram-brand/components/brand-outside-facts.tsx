import type { InstagramSheetOutsideField } from '@/api/models/instagram'
import { formatDate } from '@/pages/instagram/utils/format'
import { SHEET_FIELD_LABELS } from '@/pages/instagram-brand/utils/brand-sheet-labels'

export function BrandOutsideFacts({ facts }: { facts: InstagramSheetOutsideField[] }) {
  const measured = facts.filter((fact) => fact.reason === null)

  if (measured.length === 0) {
    return (
      <p className="rounded-3 border border-line bg-card p-4 text-[13.5px]">
        Nenhum dado de fora do Instagram foi gravado para esta marca.
      </p>
    )
  }

  return (
    <dl className="grid rounded-3 bg-card px-4 py-1 text-[13px] shadow-1">
      {measured.map((fact) => (
        <div
          key={fact.field}
          className="grid grid-cols-[220px_minmax(0,1fr)_auto] items-baseline gap-x-3 border-b border-line py-2 last:border-b-0 max-md:grid-cols-1"
        >
          <dt className="text-ink-3">{SHEET_FIELD_LABELS[fact.field]}</dt>
          <dd className="font-semibold">
            {fact.figure && <b className="mr-2 tabular-nums">{fact.figure}</b>}
            {fact.statement}
          </dd>
          <dd className="text-[12px] text-ink-3">
            {fact.readAt && `consultado em ${formatDate(fact.readAt)}`}
            {fact.url && (
              <a href={fact.url} target="_blank" rel="noreferrer" className="ml-2 font-semibold text-brand">
                fonte
              </a>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
