import { useState } from 'react'
import type { YoutubeThirdPartyVideo } from '@/api/models/youtube-research'
import { ModalDialog } from '@/layout/components/common/modal-dialog'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { formatCount } from '@/pages/seo/utils/format-count'
import { ThirdPartyVideoList } from '@/pages/youtube/components/chapters/content/third-party-video-list'

const MAX_VISIBLE_VIDEOS = 5

export function VideoExplorer({ videos }: { videos: YoutubeThirdPartyVideo[] }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const sortedVideos = [...videos].sort((first, second) => second.views - first.views)

  return (
    <div role="group" aria-label="Vídeos de terceiros" className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-3 bg-card p-3 shadow-1">
      <header className="flex flex-wrap items-baseline gap-x-2">
        <h4 className="text-[13px] font-bold">Vídeos de terceiros</h4>
        <p className="text-[12px] text-ink-3">{formatCount(videos.length, 'vídeo', 'vídeos')}, do mais visto para o menos visto</p>
      </header>
      {videos.length === 0 ? (
        <p className="text-[13px] text-ink-3">Nenhum vídeo de terceiros na pesquisa.</p>
      ) : (
        <ThirdPartyVideoList videos={sortedVideos.slice(0, MAX_VISIBLE_VIDEOS)} />
      )}
      {videos.length > MAX_VISIBLE_VIDEOS && (
        <button type="button" className="justify-self-start text-[12.5px] font-semibold text-brand" onClick={() => setIsDialogOpen(true)}>
          ver todos ({formatNumber(videos.length)})
        </button>
      )}
      {isDialogOpen && (
        <ModalDialog title={`Todos os ${formatNumber(videos.length)} vídeos de terceiros`} onClose={() => setIsDialogOpen(false)}>
          <ThirdPartyVideoList videos={sortedVideos} />
        </ModalDialog>
      )}
    </div>
  )
}
