import { OpportunitiesGapCard } from "@/pages/channel/tiktok/components/chapters/opportunities/opportunities-gap-card";
import { SourceMark } from "@/pages/channel/tiktok/components/shared/source-mark";
import { useTiktokRound } from "@/pages/channel/tiktok/contexts/tiktok-round-context";
import { splitGaps } from "@/pages/channel/tiktok/utils/cross-reading";
import { MARKET_LABELS, MARKETS } from "@/pages/channel/tiktok/utils/markets";

function describeHiddenGaps(count: number): string {
  const subject =
    count === 1
      ? "espaço de conteúdo não aparece"
      : "espaços de conteúdo não aparecem";

  return `${count} ${subject}: os anúncios e vídeos deste mercado não foram anotados`;
}

export function OpportunitiesGaps() {
  const { round } = useTiktokRound();
  const { shown, hiddenWithoutContent } = splitGaps(round.data);
  const { crossReading, gaps } = round.data.opportunities;
  const findMarket = (crossReadingId: string) =>
    crossReading.find((row) => row.id === crossReadingId)?.market ?? null;

  return (
    <>
      <p className="flex items-center gap-2 text-[12px] text-ink-3">
        <SourceMark kind="web" /> hipóteses tiradas do que foi lido em sites;
        nada foi conferido no TikTok.
      </p>
      {gaps.length === 0 && (
        <p className="text-[12.5px] font-semibold text-attention">
          nenhum espaço vazio achado nas páginas abertas
        </p>
      )}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3">
        {shown.map((gap) => (
          <OpportunitiesGapCard
            key={gap.id}
            gap={gap}
            market={findMarket(gap.crossReadingId)}
          />
        ))}
      </div>
      {MARKETS.map((market) => {
        const count = hiddenWithoutContent.filter(
          (gap) => findMarket(gap.crossReadingId) === market,
        ).length;

        return (
          count > 0 && (
            <p
              key={market}
              className="text-[12.5px] font-semibold text-attention"
            >
              {`${MARKET_LABELS[market]}: ${describeHiddenGaps(count)}`}
            </p>
          )
        );
      })}
    </>
  );
}
