import { XPeopleBlocks } from '@/pages/x/components/chapters/people/x-people-blocks'
import { XChapter } from '@/pages/x/components/chapters/x-chapter'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { hasXPeople, listXPeoplePartLinks } from '@/pages/x/utils/x-people'

export function XPeopleChapter() {
  const { round } = useXRound()
  const parts = round.competitors.some(hasXPeople) ? listXPeoplePartLinks('people') : undefined

  return (
    <XChapter id="people" parts={parts}>
      <XPeopleBlocks competitors={round.competitors} />
    </XChapter>
  )
}
