import { TiktokEvidenceMarket, TiktokVideoGroup, type TiktokDescribedVideo } from '@/api/models/tiktok-round-data'
import { ContentVideosTable } from '@/pages/channel/tiktok/components/chapters/content/content-videos-table'
import { isBannedVideo } from '@/pages/channel/tiktok/components/chapters/content/is-banned-video'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'

const GROUPS = [TiktokVideoGroup.WORK, TiktokVideoGroup.AI_TOOLS, TiktokVideoGroup.STUDY]

export function ContentVideos({ videos }: { videos: TiktokDescribedVideo[] }) {
  const allowedVideos = videos.filter((video) => !isBannedVideo(video))
  const hasBrazilianVideo = videos.some((video) => video.market === TiktokEvidenceMarket.BRAZIL)

  return (
    <ChapterPart id="conteudo-videos" title="Vídeos reais" note="descritos por páginas fora do TikTok; abra a linha para ver a fonte">
      <div className="grid gap-1 rounded-2 border-l-4 border-attention bg-card px-3 py-2 text-[13px] font-semibold shadow-1">
        <p className="flex flex-wrap items-center gap-2">
          <SourceMark kind="web" /> Esta lista não é amostra: a imprensa conta o que deu certo ou deu escândalo. Ela não diz que formato vence.
        </p>
        {!hasBrazilianVideo && <p>Nenhum vídeo comprovadamente brasileiro foi achado nas páginas abertas.</p>}
      </div>
      {GROUPS.map((group) => (
        <ContentVideosTable key={group} group={group} videos={allowedVideos.filter((video) => video.group === group)} />
      ))}
    </ChapterPart>
  )
}
