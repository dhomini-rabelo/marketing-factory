import { ContentRealParts } from '@/pages/channel/tiktok/components/chapters/content/content-real-parts'
import { describeBackground } from '@/pages/channel/tiktok/components/chapters/content/utils/describe-background'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'

export function ContentBackground() {
  const { round } = useTiktokRound()

  return (
    <details id="conteudo-fora" className="scroll-mt-16 rounded-3 border border-line px-4 py-3 max-xl:scroll-mt-24">
      <summary className="cursor-pointer text-[14px] font-bold">Lido fora do TikTok: {describeBackground(round)}</summary>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 pt-3">
        <ContentRealParts />
      </div>
    </details>
  )
}
