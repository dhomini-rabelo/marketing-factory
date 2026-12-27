import { TiktokBrandStatus, type TiktokBrandOnTikTok } from '@/api/models/tiktok-round-data'
import { describeEntryAbsence } from '@/pages/channel/tiktok/components/chapters/competitors/utils/brands'
import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { WebEvidence } from '@/pages/channel/tiktok/components/shared/web-evidence'
import { NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { NO_PAGE_OPENED } from '@/pages/channel/tiktok/utils/describe-web-absence'

type CompetitorsTiktokRowProps = {
  entry: TiktokBrandOnTikTok
  hasReadProfile: boolean
}

export function CompetitorsTiktokRow({ entry, hasReadProfile }: CompetitorsTiktokRowProps) {
  const { round } = useTiktokRound()
  const { brand, status, whatItDoes, numbers, declaredBy, searchedIn, evidences } = entry
  const isNotFound = status === TiktokBrandStatus.NOT_FOUND
  const absence = describeEntryAbsence(round.data.competitors.onTikTok, round, brand)
  const isNotCollected = isNotFound && absence === NO_PAGE_OPENED
  const situation = isNotCollected ? 'não coletado' : status
  const isOnlyAboutWeb = hasReadProfile && status !== TiktokBrandStatus.PUBLISHED_CASE

  return (
    <ExpandableRow
      label={`Fonte de ${brand}`}
      actionLabel="fonte"
      cells={[
        <span className="font-bold">{brand}</span>,
        <span className="font-semibold">{isOnlyAboutWeb ? `${situation} na web` : situation}</span>,
        <div className="grid gap-0.5 leading-snug">
          <p>{whatItDoes ?? (isNotFound ? absence : NOT_INFORMED)}</p>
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
