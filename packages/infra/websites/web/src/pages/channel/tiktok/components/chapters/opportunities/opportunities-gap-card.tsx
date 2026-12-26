import {
  TiktokGapMissing,
  type TiktokGap,
  type TiktokMarket,
} from "@/api/models/tiktok-round-data";
import { MARKET_LABELS } from "@/pages/channel/tiktok/utils/markets";

const MISSING_LABELS: Record<TiktokGapMissing, string> = {
  [TiktokGapMissing.PROMISE]: "falta promessa",
  [TiktokGapMissing.CONTENT]: "falta conteúdo",
};

type OpportunitiesGapCardProps = {
  gap: TiktokGap;
  market: TiktokMarket | null;
};

export function OpportunitiesGapCard({
  gap,
  market,
}: OpportunitiesGapCardProps) {
  return (
    <article
      aria-label={gap.title}
      className="grid content-start gap-2 rounded-3 bg-card p-3.5 shadow-1"
    >
      <span className="justify-self-start rounded-full bg-code-bg px-2 py-0.5 text-[10.5px] font-bold">
        {MISSING_LABELS[gap.missing]}
      </span>
      <h4 className="text-[14px] font-bold leading-snug">{gap.title}</h4>
      <dl className="grid gap-1.5 text-[12.5px] leading-snug">
        {[
          ["Dor", market ? `${gap.pain} · ${MARKET_LABELS[market]}` : gap.pain],
          ["Onde foi procurado", gap.searchedIn],
          ["O que confirmaria", gap.wouldConfirm],
          ["Quem pode conferir", gap.whoCanCheck],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-[11px] font-bold uppercase text-ink-3">
              {label}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
