import { ContentRealParts } from '@/pages/channel/tiktok/components/chapters/content/content-real-parts'
import { isBannedVideo } from '@/pages/channel/tiktok/components/chapters/content/is-banned-video'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { formatCount } from '@/pages/channel/tiktok/utils/number-format'

export function ContentBackground() {
  const { round } = useTiktokRound()
  const { describedVideos, studies } = round.data.content
  const bannedTotal = describedVideos.filter(isBannedVideo).length

  return (
    <details id="conteudo-fora" className="scroll-mt-16 rounded-3 border border-line px-4 py-3 max-xl:scroll-mt-24">
      <summary className="cursor-pointer text-[14px] font-bold">
        Lido fora do TikTok:{' '}
        {formatCount(describedVideos.length - bannedTotal, 'vídeo descrito', 'vídeos descritos')},{' '}
        {formatCount(bannedTotal, 'vetado', 'vetados')} e {formatCount(studies.length, 'estudo', 'estudos')}
        {studies.length > 0 && ', sem formato vencedor'}
      </summary>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 pt-3">
        <ContentRealParts />
      </div>
    </details>
  )
}
