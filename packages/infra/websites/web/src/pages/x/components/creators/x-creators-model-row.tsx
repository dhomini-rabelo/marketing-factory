import type { XLimits } from '@/api/models/x-competitor'
import { XEvidenceKind, type XVideoApproach } from '@/api/models/x-round-document'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XProofList } from '@/pages/x/components/common/x-proof-list'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XRowFewPostsNote } from '@/pages/x/components/common/x-row-few-posts-note'
import {
  X_APPROACH_COLUMNS,
  X_APPROACH_GRID_CLASS_NAME,
} from '@/pages/x/components/creators/x-creators-models-columns'
import { X_APPROACH_LABELS } from '@/pages/x/utils/x-labels'
import { toXEvidence } from '@/pages/x/utils/x-proofs'

type XCreatorsModelRowProps = {
  approach: XVideoApproach
  videoUrls: string[]
  howItIsMade: string | undefined
  limits: XLimits
}

export function XCreatorsModelRow({
  approach,
  videoUrls,
  howItIsMade,
  limits,
}: XCreatorsModelRowProps) {
  return (
    <XDetails
      summary={
        <span className={X_APPROACH_GRID_CLASS_NAME}>
          <span className="col-span-2 font-bold md:col-span-1">
            {X_APPROACH_LABELS[approach]}
            <XRowFewPostsNote
              indicatorKeys={X_APPROACH_COLUMNS.map(
                (column) => `creators/approach/${approach}/${column.metric}`,
              )}
            />
          </span>
          {X_APPROACH_COLUMNS.map((column) => (
            <span key={column.metric} className="min-w-0">
              <span className="text-xs text-ink-3 md:sr-only">{column.label}: </span>
              <XIndicatorValue
                indicatorKey={`creators/approach/${approach}/${column.metric}`}
                isFewPostsNoteAside
              />
            </span>
          ))}
        </span>
      }
    >
      {howItIsMade ? (
        <p className="[overflow-wrap:anywhere]">Como é feito: {howItIsMade}</p>
      ) : (
        <XReason field="approachNotes" limits={limits} />
      )}
      <XProofList evidence={toXEvidence(videoUrls, XEvidenceKind.VIDEO)} />
    </XDetails>
  )
}
