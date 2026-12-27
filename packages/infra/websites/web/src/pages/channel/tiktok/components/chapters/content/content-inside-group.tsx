import { ContentInsideRow } from '@/pages/channel/tiktok/components/chapters/content/content-inside-row'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'
import type { InsideVideoReading } from '@/pages/channel/tiktok/utils/inside-videos'
import { VIDEO_ORIGIN_LABELS, type VideoOrigin } from '@/pages/channel/tiktok/utils/video-origin'

const COLUMNS = [
  { label: 'Vídeo', width: 170 },
  { label: 'Abertura, formato e quem fala' },
  { label: 'Selo', width: 200 },
  { label: 'Curtidas', width: 80 },
  { label: 'Salvos', width: 80 },
  { label: 'Comentários', width: 110 },
  { label: ' ', width: 20 },
]

type ContentInsideGroupProps = { origin: VideoOrigin; videos: InsideVideoReading[] }

export function ContentInsideGroup({ origin, videos }: ContentInsideGroupProps) {
  const label = VIDEO_ORIGIN_LABELS[origin]

  return (
    <section aria-label={label} className="grid grid-cols-[minmax(0,1fr)] gap-1.5 rounded-3 bg-card px-4 py-3 shadow-1">
      <h4 className="text-[14px] font-bold">{label}</h4>
      {videos.length === 0 ? (
        <p className="text-[12.5px] italic text-attention">nenhum vídeo deste grupo visto por dentro</p>
      ) : (
        <WideTable label={`Vídeos por dentro: ${label}`} columns={COLUMNS}>
          {videos.map((video) => (
            <ContentInsideRow key={video.post.videoId} video={video} />
          ))}
        </WideTable>
      )}
    </section>
  )
}
