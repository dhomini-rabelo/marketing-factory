import {
  TiktokEvidenceMarket,
  TiktokMarket,
  type TiktokCrossReadingRow,
} from "@/api/models/tiktok-round-data";
import { OpportunitiesClaimBlock } from "@/pages/channel/tiktok/components/chapters/opportunities/opportunities-claim-block";
import { EMPTY_QUOTES_TEXT } from "@/pages/channel/tiktok/components/chapters/customers/empty-quotes-text";
import { DataTable } from "@/pages/channel/tiktok/components/data-table";
import { ExpandableRow } from "@/pages/channel/tiktok/components/expandable-row";
import { ShowMoreButton } from "@/pages/channel/tiktok/components/shared/show-more-button";
import { SourceMark } from "@/pages/channel/tiktok/components/shared/source-mark";
import { useTiktokRound } from "@/pages/channel/tiktok/contexts/tiktok-round-context";
import { useCappedItems } from "@/pages/channel/tiktok/hooks/use-capped-items";
import { listAnnotatedItems } from "@/pages/channel/tiktok/utils/annotated-items";
import {
  describeContentCoverage,
  readContentCoverage,
} from "@/pages/channel/tiktok/utils/cross-reading";
import { MARKET_LABELS } from "@/pages/channel/tiktok/utils/markets";
import { isExample } from "@/pages/channel/tiktok/utils/round-values";

const COLUMNS = [
  { label: "Dor", width: 150 },
  { label: "Cliente diz" },
  { label: "Quem promete" },
  { label: "Quem é criticado" },
  { label: "Conteúdo", width: 190 },
  { label: "", width: 36 },
];

function readCustomerVoice({ market, customers }: TiktokCrossReadingRow) {
  if (market !== TiktokMarket.BRAZIL) return customers;

  const evidences = customers.evidences.filter(
    (evidence) => evidence.market === TiktokEvidenceMarket.BRAZIL,
  );

  return evidences.length > 0
    ? { text: customers.text, evidences }
    : { text: EMPTY_QUOTES_TEXT[market], evidences };
}

export function OpportunitiesCrossReadingTable({
  market,
}: {
  market: TiktokMarket;
}) {
  const { round } = useTiktokRound();
  const rows = round.data.opportunities.crossReading.filter(
    (row) => row.market === market,
  );
  const { state, actions } = useCappedItems(rows);
  const hasExampleContent = listAnnotatedItems(round.data, market).some(
    (item) => isExample(item.evidence),
  );

  return (
    <section
      aria-label={`Leitura cruzada: ${MARKET_LABELS[market]}`}
      className="grid gap-2 rounded-3 bg-card p-3 shadow-1"
    >
      <p className="justify-self-start rounded-full bg-ink px-2.5 py-0.5 text-[11.5px] font-bold text-card">
        {MARKET_LABELS[market]}
      </p>
      <DataTable
        label={`Leitura cruzada ${MARKET_LABELS[market]}`}
        columns={COLUMNS}
      >
        {state.visibleItems.map((row) => {
          const customers = readCustomerVoice(row);

          return (
            <ExpandableRow
              key={row.id}
              label={`Ver as frases: ${row.pain}`}
              cells={[
                <b key="pain">{row.pain}</b>,
                customers.text,
                row.promisedBy.text,
                row.criticized.text,
                <span key="content" className="grid justify-items-start gap-1">
                  {describeContentCoverage(
                    readContentCoverage(round.data, row),
                  )}
                  {hasExampleContent && <SourceMark kind="example" />}
                </span>,
              ]}
            >
              <div className="grid grid-cols-3 gap-4 pt-2">
                <OpportunitiesClaimBlock
                  title="Cliente diz"
                  claim={customers}
                />
                <OpportunitiesClaimBlock
                  title="Quem promete"
                  claim={row.promisedBy}
                />
                <OpportunitiesClaimBlock
                  title="Quem é criticado"
                  claim={row.criticized}
                />
              </div>
              <p className="pt-3 text-[12.5px]">
                <b>O que sugere:</b> <span>{row.suggests}</span>
              </p>
              <p className="text-[12.5px] text-attention">
                <b>O que não prova:</b> <span>{row.doesNotProve}</span>
              </p>
            </ExpandableRow>
          );
        })}
      </DataTable>
      {rows.length === 0 && (
        <p className="text-[12.5px] font-semibold text-attention">
          não achado nas páginas abertas
        </p>
      )}
      <ShowMoreButton
        hiddenCount={state.hiddenCount}
        isExpanded={state.isExpanded}
        onClick={actions.toggle}
      />
    </section>
  );
}
