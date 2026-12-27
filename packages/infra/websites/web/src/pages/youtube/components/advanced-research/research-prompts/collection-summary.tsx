import type { YoutubeCollection, YoutubeCollectionStatus } from '@/api/models/youtube-collection'
import { formatCalendarDate } from '@/layout/utils/format-calendar-date'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'

const STOP_MESSAGES: Record<YoutubeCollectionStatus, (reason: string) => string> = {
  complete: (reason) => `A coleta terminou, mas alguns itens falharam: ${reason}.`,
  partial: (reason) => `A coleta parou antes do fim: ${reason}. A análise pode seguir com o que já veio.`,
  blocked: (reason) =>
    `O YouTube bloqueou a coleta: ${reason}. Não tente de novo para contornar. A análise pode seguir com o que já veio.`,
}

export function CollectionSummary({ collection }: { collection: YoutubeCollection }) {
  const { counts, status, stopReason } = collection

  return (
    <>
      <p className="text-[13px] text-ink-2">
        Coleta de {formatCalendarDate(collection.collectedAt)}: {formatNumber(counts.searches)} buscas,{' '}
        {formatNumber(counts.videos)} vídeos, {formatNumber(counts.transcripts)} transcrições,{' '}
        {formatNumber(counts.channels)} canais e {formatNumber(counts.commentedVideos)} vídeos com comentários.
      </p>
      {stopReason && (
        <p className="text-[13px] text-attention">{STOP_MESSAGES[status](stopReason.replace(/\.+$/, ''))}</p>
      )}
    </>
  )
}
