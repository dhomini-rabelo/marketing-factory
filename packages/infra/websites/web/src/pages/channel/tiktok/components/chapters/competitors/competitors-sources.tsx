import type { TiktokWebEvidence } from '@/api/models/tiktok-round-data'
import { WebEvidence } from '@/pages/channel/tiktok/components/shared/web-evidence'

export function CompetitorsSources({ evidences }: { evidences: TiktokWebEvidence[] }) {
  return (
    <ul className="grid gap-2">
      {evidences.map((evidence, index) => (
        <li key={`${evidence.url} ${index}`}>
          <WebEvidence evidence={evidence} />
        </li>
      ))}
    </ul>
  )
}
