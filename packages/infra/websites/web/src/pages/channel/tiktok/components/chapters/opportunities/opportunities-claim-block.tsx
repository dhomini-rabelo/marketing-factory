import type { TiktokClaim } from "@/api/models/tiktok-round-data";
import { WebEvidence } from "@/pages/channel/tiktok/components/shared/web-evidence";

export function OpportunitiesClaimBlock({
  title,
  claim,
}: {
  title: string;
  claim: TiktokClaim;
}) {
  return (
    <div className="grid content-start gap-2">
      <h4 className="text-[11px] font-bold uppercase text-ink-3">{title}</h4>
      <p className="text-[12.5px] font-semibold leading-snug">{claim.text}</p>
      {claim.evidences.map((evidence) => (
        <WebEvidence
          key={`${evidence.url}-${evidence.statement}`}
          evidence={evidence}
        />
      ))}
    </div>
  );
}
