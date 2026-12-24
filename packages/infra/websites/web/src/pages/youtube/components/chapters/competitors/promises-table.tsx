import type { CompetitorsChapter } from '@/api/models/youtube-research-chapters'
import { EvidenceTable } from '@/pages/youtube/components/study/evidence-table'
import { PROMISE_REACH_LABELS } from '@/pages/youtube/utils/study-labels'

export function PromisesTable({ promises }: { promises: CompetitorsChapter['promises'] }) {
  return (
    <EvidenceTable
      label="Mapa de promessas"
      columns={['Promessa', 'Quantas prometem', 'Quem promete']}
      rows={promises.map((promise) => ({
        id: promise.id,
        cells: [promise.promise, PROMISE_REACH_LABELS[promise.reach], promise.brands.join(', ') || 'nenhuma marca'],
        evidences: promise.evidences,
      }))}
    />
  )
}
