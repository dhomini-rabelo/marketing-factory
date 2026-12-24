import type { StudyEvidence } from '@/api/models/youtube-research-chapters'
import { EvidenceItem } from '@/pages/youtube/components/study/evidence-item'

export function EvidenceList({ evidences }: { evidences: StudyEvidence[] }) {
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
