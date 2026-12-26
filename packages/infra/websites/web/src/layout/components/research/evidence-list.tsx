import type { ResearchEvidence } from '@/api/models/research'
import { EvidenceItem } from '@/layout/components/research/evidence-item'

export function EvidenceList({ evidences }: { evidences: ResearchEvidence[] }) {
  return (
    <ul className="grid gap-2.5">
      {evidences.map((evidence, position) => (
        <li key={position}>
          <EvidenceItem evidence={evidence} />
        </li>
      ))}
    </ul>
  )
}
