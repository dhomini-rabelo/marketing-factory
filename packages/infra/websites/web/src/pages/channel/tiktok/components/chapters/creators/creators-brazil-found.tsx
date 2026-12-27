import { describeBrazilCreators } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-pace'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { countBrazilCreators } from '@/pages/channel/tiktok/utils/creator-readings'

export function CreatorsBrazilFound() {
  const { round } = useTiktokRound()
  const study = readTiktokPages(round.data)

  if (!study) return null

  return <p className="text-[13px] text-ink-2">{describeBrazilCreators(countBrazilCreators(study))}</p>
}
