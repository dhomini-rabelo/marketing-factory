import { CompetitorRole } from '@/api/models/competitor'
import { TiktokBrandStatus } from '@/api/models/tiktok-round-data'
import { CompetitorsAdProof } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-ad-proof'
import { CompetitorsAdQuote } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-ad-quote'
import { CompetitorsSources } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-sources'
import {
  describeEntryAbsence,
  findTiktokEntry,
  isSameBrand,
} from '@/pages/channel/tiktok/components/chapters/competitors/utils/brands'
import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { ValueText } from '@/pages/channel/tiktok/components/shared/value-text'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { CollectedPart, explainEmpty } from '@/pages/channel/tiktok/utils/empty-reason'
import { isMissing, isWebUrl, NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'

const ROLE_LABELS: Record<CompetitorRole, string> = {
  [CompetitorRole.MAIN]: 'principal',
  [CompetitorRole.SECONDARY]: 'secundário',
}

export function CompetitorsAdsRow({ brand }: { brand: string }) {
  const { round, competitors } = useTiktokRound()
  const { competitors: study } = round.data
  const role = competitors.find((competitor) => isSameBrand(competitor.name, brand))?.role
  const ads = study.ads.filter((ad) => isSameBrand(ad.advertiser, brand))
  const { address, status, whatItDoes, searchedIn, evidences } = findTiktokEntry(study.onTikTok, round, brand)

  return (
    <ExpandableRow
      label={`Detalhe de ${brand}`}
      cells={[
        <>
          <p className="text-[13.5px] font-bold">{brand}</p>
          {role && <p className="text-[11px] text-ink-3">{ROLE_LABELS[role]}</p>}
        </>,
        ads.length === 0 ? (
          <p className="italic leading-snug text-attention">
            {explainEmpty(round.data, { part: CollectedPart.COMPETITOR_ADS, competitorName: brand })}
          </p>
        ) : (
          <div className="grid gap-2">
            {ads.map((ad) => (
              <CompetitorsAdQuote key={ad.id} ad={ad} />
            ))}
          </div>
        ),
        <span className="[overflow-wrap:anywhere]">
          {!isMissing(address) && isWebUrl(address) ? (
            <a
              href={address}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand"
              onClick={(event) => event.stopPropagation()}
            >
              {address}
            </a>
          ) : (
            <ValueText value={address} />
          )}
        </span>,
        <span className="leading-snug">
          {whatItDoes ??
            (status === TiktokBrandStatus.NOT_FOUND
              ? describeEntryAbsence(study.onTikTok, round, brand)
              : NOT_INFORMED)}
        </span>,
      ]}
    >
      <div className="grid gap-2 py-2">
        {ads.map((ad) => (
          <CompetitorsAdProof key={ad.id} ad={ad} />
        ))}
        <CompetitorsSources evidences={evidences} />
        <p className="text-[12px] text-ink-3">Onde foi procurado: {searchedIn}</p>
      </div>
    </ExpandableRow>
  )
}
