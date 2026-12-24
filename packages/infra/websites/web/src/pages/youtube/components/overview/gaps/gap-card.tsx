import type { YoutubeGap } from '@/api/models/youtube-research'
import { TextSegments } from '@/pages/youtube/components/text-segments'

type GapCardProps = {
  gap: YoutubeGap
}

export function GapCard({ gap }: GapCardProps) {
  return (
    <li className="grid content-start gap-1.5 rounded-2 border border-line p-3.5">
      <h5 className="text-[13.5px] font-bold">
        {gap.order}. {gap.title}
        {gap.isBet && (
          <span
            title="Sem pergunta ou sugestão que confirme a procura"
            className="ml-2 rounded-full bg-bg px-2 py-0.5 text-[11px] font-semibold text-ink-3"
          >
            aposta
          </span>
        )}
      </h5>
      <p className="text-[12px] text-ink-3">
        Para: {gap.audience}
        <span className="block">
          {gap.searchTerm === null ? (
            <i>nenhum termo de busca confirmado</i>
          ) : (
            <>
              Busca: <b className="font-semibold text-ink">{gap.searchTerm}</b>
            </>
          )}
        </span>
      </p>
      <p className="text-[12.5px] leading-normal text-ink-2">
        <TextSegments segments={gap.evidence} />
      </p>
    </li>
  )
}
