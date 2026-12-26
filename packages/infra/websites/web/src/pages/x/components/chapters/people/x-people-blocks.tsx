import { type XCompetitor, XStageStatus } from '@/api/models/x'
import { XProfileStatus } from '@/api/models/x-competitor'
import { XCompanyGroup } from '@/pages/x/components/chapters/x-company-group'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { XPeopleSection } from '@/pages/x/components/competitor/people/x-people-section'

type XPeopleBlocksProps = {
  competitors: XCompetitor[]
}

export function XPeopleBlocks({ competitors }: XPeopleBlocksProps) {
  const withAccount = competitors.filter(
    (competitor) => competitor.profile.status === XProfileStatus.FOUND,
  )

  if (withAccount.length === 0) {
    return (
      <XPartState
        what="quem fala por cada empresa"
        stage={XStageStatus.NOT_STARTED}
        hasData={false}
      >
        {null}
      </XPartState>
    )
  }

  return withAccount.map((competitor) => (
    <XCompanyGroup key={competitor.name} name={competitor.name}>
      <XPeopleSection competitor={competitor} />
    </XCompanyGroup>
  ))
}
