import type { YoutubeCompetitor } from '@/api/models/youtube-research'
import { NumbersFrame } from '@/pages/youtube/components/chapters/competitors/numbers-frame'
import { MENTION_COLUMNS } from '@/pages/youtube/utils/youtube-columns'

export function MentionNumbersTable({ competitors }: { competitors: YoutubeCompetitor[] }) {
  return (
    <NumbersFrame
      title="Vídeos de terceiros que citam a marca"
      subtitle="contagem da amostra achada nas buscas, não do YouTube inteiro · tom classificado por IA"
      competitors={competitors}
      columns={MENTION_COLUMNS}
    />
  )
}
