import type { XCompetitor } from '@/api/models/x'
import { describeXMissingSituation } from '@/pages/x/utils/x-missing-situation'

type XCollectionGapProps = {
  field: string
  competitor?: XCompetitor
}

export function XCollectionGap({ field, competitor }: XCollectionGapProps) {
  const { label, text } = describeXMissingSituation(field, competitor)

  return (
    <>
      {label}: {text}
    </>
  )
}
