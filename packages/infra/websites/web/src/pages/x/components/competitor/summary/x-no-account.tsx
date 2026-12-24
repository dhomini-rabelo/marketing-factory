import type { XCompetitor } from '@/api/models/x'
import { XProfileStatus } from '@/api/models/x-competitor'
import { XReason } from '@/pages/x/components/common/x-reason'
import {
  X_HANDLE_SOURCE_LABELS,
  X_NO_ACCOUNT_LABELS,
} from '@/pages/x/components/competitor/summary/x-profile-labels'

type XNoAccountProps = {
  competitor: XCompetitor
}

export function XNoAccount({ competitor }: XNoAccountProps) {
  const { status, handleSource, handleEvidence } = competitor.profile

  if (status === XProfileStatus.FOUND) {
    return null
  }

  return (
    <div className="grid gap-2 rounded-2 bg-card p-4 shadow-1">
      <p className="font-bold">{X_NO_ACCOUNT_LABELS[status]}</p>
      <p>
        Como se procurou: {handleSource ? X_HANDLE_SOURCE_LABELS[handleSource] : 'não gravado'}
        {handleEvidence && ` · ${handleEvidence}`}
      </p>
      <XReason field="profile" limits={competitor.limits} />
    </div>
  )
}
