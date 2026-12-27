import type { YoutubeCompetitor } from '@/api/models/youtube-research'
import { OfficialVideoGroup } from '@/pages/youtube/components/chapters/content/official-video-group'

export function OfficialTopVideos({ competitors }: { competitors: YoutubeCompetitor[] }) {
  if (competitors.length === 0) return <p className="text-[13px] text-ink-3">Nenhum canal de concorrente na pesquisa.</p>

  return (
    <>
      <OfficialVideoGroup group="outliers" competitors={competitors} />
      <OfficialVideoGroup group="everyday" competitors={competitors} />
    </>
  )
}
