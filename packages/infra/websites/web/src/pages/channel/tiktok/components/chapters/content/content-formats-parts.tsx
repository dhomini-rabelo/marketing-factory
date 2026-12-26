import { FormatsSection } from '@/pages/channel/tiktok/components/chapters/content/formats-section'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'

export function ContentFormatsParts() {
  const { round } = useTiktokRound()

  return (
    <>
      <FormatsSection data={round.data} />
    </>
  )
}
