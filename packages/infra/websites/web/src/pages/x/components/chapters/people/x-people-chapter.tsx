import { XChapter } from '@/pages/x/components/chapters/x-chapter'
import { XPeopleBlocks } from '@/pages/x/components/chapters/people/x-people-blocks'
import { useXRound } from '@/pages/x/contexts/x-round-context'

export function XPeopleChapter() {
  const { round } = useXRound()

  return (
    <XChapter id="people">
      <XPeopleBlocks competitors={round.competitors} />
    </XChapter>
  )
}
