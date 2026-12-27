import type { XCompetitor } from '@/api/models/x'
import { scrollToSection } from '@/layout/utils/scroll-to-section'
import { XComparisonFollowers } from '@/pages/x/components/overview/x-comparison-followers'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { describeXAccountGap } from '@/pages/x/utils/x-account-gap'
import { X_CHAPTERS } from '@/pages/x/utils/x-chapters'

type XComparisonDetailProps = {
  competitor: XCompetitor
}

export function XComparisonDetail({ competitor }: XComparisonDetailProps) {
  const { selectCompany } = useXNavigation()
  const accountGap = describeXAccountGap(competitor)

  function openProfile() {
    selectCompany(competitor.name)
    scrollToSection(X_CHAPTERS.companies.anchor)
  }

  return (
    <div className="grid justify-items-start gap-1 pt-2 text-[13px]">
      <p>Promessa: {competitor.positioning.promise?.text ?? 'não gravada nesta leitura'}</p>
      <p>Seguidores: {accountGap ?? <XComparisonFollowers competitor={competitor} />}</p>
      <button type="button" className="font-bold text-brand" onClick={openProfile}>
        Ver a ficha
      </button>
    </div>
  )
}
