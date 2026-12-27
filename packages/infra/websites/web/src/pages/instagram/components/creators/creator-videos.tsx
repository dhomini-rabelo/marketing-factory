import type { InstagramCreator } from '@/api/models/instagram'
import { CreatorVideo } from '@/pages/instagram/components/creators/creator-video'

type CreatorVideosProps = {
  creator: InstagramCreator
}

export function CreatorVideos({ creator }: CreatorVideosProps) {
  if (creator.videos.length === 0) return <p>nenhum vídeo dele no acervo</p>

  return (
    <ul aria-label="Vídeos no acervo" className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1">
      {creator.videos.map((video) => (
        <CreatorVideo key={video.code} video={video} />
      ))}
    </ul>
  )
}
