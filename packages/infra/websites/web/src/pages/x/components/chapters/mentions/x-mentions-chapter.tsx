import { XChapter } from '@/pages/x/components/chapters/x-chapter'
import { XMentionsBlocks } from '@/pages/x/components/chapters/mentions/x-mentions-blocks'
import { useXRound } from '@/pages/x/contexts/x-round-context'

export function XMentionsChapter() {
  const { round } = useXRound()

  return (
    <XChapter id="mentions">
      <XMentionsBlocks competitors={round.competitors} />
    </XChapter>
  )
}
