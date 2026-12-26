import { TiktokBrandStatus, type TiktokBrandOnTikTok } from '@/api/models/tiktok-round-data'
import { NOT_FOUND_IN_PAGES } from '@/pages/channel/tiktok/components/chapters/competitors/utils/brands'
import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { WebEvidence } from '@/pages/channel/tiktok/components/shared/web-evidence'
import { NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'

export function CompetitorsTiktokRow({ entry }: { entry: TiktokBrandOnTikTok }) {
  const { brand, status, whatItDoes, numbers, declaredBy, searchedIn, evidences } = entry
  const isNotFound = status === TiktokBrandStatus.NOT_FOUND

  return (
    <ExpandableRow
      label={`Fonte de ${brand}`}
      actionLabel="fonte"
      cells={[
        <span className="font-bold">{brand}</span>,
        <span className="font-semibold">{status}</span>,
        <div className="grid gap-0.5 leading-snug">
          <p>{whatItDoes ?? (isNotFound ? NOT_FOUND_IN_PAGES : NOT_INFORMED)}</p>
          {(isNotFound || !whatItDoes) && <p className="text-[11px] text-ink-3">Procurado em: {searchedIn}</p>}
        </div>,
        <div className="grid gap-0.5 leading-snug">
          <p>{numbers ?? NOT_INFORMED}</p>
          {numbers && <p className="text-[11px] text-ink-3">declarou: {declaredBy ?? NOT_INFORMED}</p>}
        </div>,
      ]}
    >
      <div className="grid gap-2 py-2">
        <p className="text-[12px] text-ink-2">
          <b>Onde se procurou:</b> {searchedIn}
        </p>
        {evidences.map((evidence, index) => (
          <WebEvidence key={`${evidence.url} ${index}`} evidence={evidence} />
        ))}
      </div>
    </ExpandableRow>
  )
}
