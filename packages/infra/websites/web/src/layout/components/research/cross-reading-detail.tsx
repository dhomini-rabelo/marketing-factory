import { CrossReadingClaim } from '@/layout/components/research/cross-reading-claim'
import type { CrossReadingRow } from '@/layout/utils/research/cross-reading'

export function CrossReadingDetail({ row }: { row: CrossReadingRow }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 pt-2">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-4">
        {row.claims.map(({ title, claim }) => (
          <CrossReadingClaim key={title} title={title} claim={claim} />
        ))}
      </div>
      <p>
        <b>O que indica:</b> {row.suggests}
      </p>
      <p className="text-attention">
        <b>O que não prova:</b> {row.doesNotProve}
      </p>
    </div>
  )
}
