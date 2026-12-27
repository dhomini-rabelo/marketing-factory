import { useState } from 'react'
import type { InstagramCreatorVideo } from '@/api/models/instagram'
import { PostDetail } from '@/pages/instagram/components/post-library/post-detail'
import { describeVideoResult } from '@/pages/instagram/utils/creator-labels'

type CreatorVideoProps = {
  video: InstagramCreatorVideo
}

export function CreatorVideo({ video }: CreatorVideoProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <li className="min-w-0">
      <button
        type="button"
        aria-expanded={isOpen}
        className="mr-1.5 font-semibold text-brand"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? 'fechar' : 'ver'} vídeo {video.code} {isOpen ? '▾' : '▸'}
      </button>
      {describeVideoResult(video)}
      {isOpen && <PostDetail code={video.code} />}
    </li>
  )
}
