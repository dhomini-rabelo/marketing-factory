import type { XCompetitor } from '@/api/models/x'
import { XPeopleBlocks } from '@/pages/x/components/chapters/people/x-people-blocks'

type XPeopleSectionProps = {
  competitor: XCompetitor
}

export function XPeopleSection({ competitor }: XPeopleSectionProps) {
  return (
    <section aria-label="Quem fala pela empresa" className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <h3 className="text-base font-bold">
        Quem fala pela empresa ({competitor.representatives.length})
      </h3>
      <XPeopleBlocks competitors={[competitor]} />
    </section>
  )
}
