import { ContentRealParts } from '@/pages/tiktok/components/chapters/content/content-real-parts'
import { describeBackground } from '@/pages/tiktok/components/chapters/content/utils/describe-background'
import { CollapsedBlock } from '@/pages/tiktok/components/shared/collapsed-block'
import { useTiktokRound } from '@/pages/tiktok/contexts/tiktok-round-context'

export function ContentBackground() {
  const { round } = useTiktokRound()

  return (
    <CollapsedBlock id="conteudo-fora" summary={<>Lido fora do TikTok: {describeBackground(round)}</>}>
      <ContentRealParts />
    </CollapsedBlock>
  )
}
