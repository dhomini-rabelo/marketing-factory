import { ContentRealParts } from '@/pages/channel/tiktok/components/chapters/content/content-real-parts'
import { describeBackground } from '@/pages/channel/tiktok/components/chapters/content/utils/describe-background'
import { CollapsedBlock } from '@/pages/channel/tiktok/components/shared/collapsed-block'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'

export function ContentBackground() {
  const { round } = useTiktokRound()

  return (
    <CollapsedBlock id="conteudo-fora" summary={<>Lido fora do TikTok: {describeBackground(round)}</>}>
      <ContentRealParts />
    </CollapsedBlock>
  )
}
