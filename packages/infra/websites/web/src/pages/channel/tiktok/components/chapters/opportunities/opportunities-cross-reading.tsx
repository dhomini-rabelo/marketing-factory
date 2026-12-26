import { OpportunitiesCrossReadingTable } from "@/pages/channel/tiktok/components/chapters/opportunities/opportunities-cross-reading-table";
import { ExampleLine } from "@/pages/channel/tiktok/components/shared/example-line";
import { useTiktokRound } from "@/pages/channel/tiktok/contexts/tiktok-round-context";
import { listAnnotatedItems } from "@/pages/channel/tiktok/utils/annotated-items";
import { MARKETS } from "@/pages/channel/tiktok/utils/markets";

export function OpportunitiesCrossReading() {
  const { round } = useTiktokRound();
  const annotationEvidences = MARKETS.flatMap((market) =>
    listAnnotatedItems(round.data, market),
  ).map((item) => item.evidence);

  return (
    <>
      {MARKETS.map((market) => (
        <OpportunitiesCrossReadingTable key={market} market={market} />
      ))}
      <p className="text-[12px] text-ink-2">
        Não aparecer nos itens anotados não prova que faltem vídeos no TikTok.
      </p>
      <ExampleLine evidences={annotationEvidences}>
        Os anúncios e vídeos anotados são de exemplo.
      </ExampleLine>
    </>
  );
}
