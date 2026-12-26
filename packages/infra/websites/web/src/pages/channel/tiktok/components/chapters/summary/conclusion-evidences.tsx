import type { TiktokConclusion } from '@/api/models/tiktok-round-data'
import { EvidenceView } from '@/pages/channel/tiktok/components/shared/evidence-view'
import { CHAPTER_PARTS } from '@/pages/channel/tiktok/utils/page-parts'

export function ConclusionEvidences({ evidences }: { evidences: TiktokConclusion['evidences'] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-2.5">
      {evidences.map((evidence, index) => (
        <div key={`${evidence.chapterId}-${index}`} className="grid content-start gap-1">
          <p className="text-[11px] font-bold uppercase text-ink-3">
            {CHAPTER_PARTS.find(({ id }) => id === evidence.chapterId)?.label}
          </p>
          <EvidenceView evidence={evidence} />
        </div>
      ))}
    </div>
  )
}
