import type { YoutubeCompetitor } from '@/api/models/youtube-research'
import { NumbersFrame } from '@/pages/youtube/components/chapters/competitors/numbers-frame'
import { CHANNEL_COLUMNS } from '@/pages/youtube/utils/youtube-columns'

export function ChannelNumbersTable({ competitors }: { competitors: YoutubeCompetitor[] }) {
  return (
    <NumbersFrame
      title="Canal oficial"
      subtitle="só a aba de vídeos, sem Shorts nem ao vivo, com datas aproximadas"
      competitors={competitors}
      columns={CHANNEL_COLUMNS}
    />
  )
}
