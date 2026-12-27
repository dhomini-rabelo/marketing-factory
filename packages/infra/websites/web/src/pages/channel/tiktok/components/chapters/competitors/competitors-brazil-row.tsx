import { CompetitorsSources } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-sources'
import { describeSearchedPages, isSameBrand } from '@/pages/channel/tiktok/components/chapters/competitors/utils/brands'
import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

export function CompetitorsBrazilRow({ brand }: { brand: string }) {
  const { round } = useTiktokRound()
  const { competitors: study, web } = round.data
  const row = study.brazil.find((candidate) => isSameBrand(candidate.name, brand))
  const claims = [row?.site, row?.priceInReais, row?.transcription, row?.support, row?.brazilianCustomer]
  const evidences = claims
    .flatMap((claim) => claim?.evidences ?? [])
    .filter(
      (evidence, index, all) =>
        all.findIndex((other) => other.url === evidence.url && other.statement === evidence.statement) === index,
    )

  return (
    <ExpandableRow
      label={`Fontes de ${brand} no Brasil`}
      actionLabel="fontes"
      cells={[
        <span className="font-bold">{brand}</span>,
        ...claims.map((claim) => claim?.text || describeWebAbsence(round, brand)),
      ]}
    >
      <div className="grid gap-2 py-2">
        {(evidences.length === 0 || claims.some((claim) => !claim?.text)) && (
          <p className="text-[12px] text-ink-2">
            <b>Onde se procurou:</b> {describeSearchedPages(web.pages, brand)}
          </p>
        )}
        <CompetitorsSources evidences={evidences} />
      </div>
    </ExpandableRow>
  )
}
