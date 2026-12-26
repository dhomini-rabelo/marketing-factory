import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeDate, NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'

type CreatorsSizeProps = {
  size: string | null
  sizeDate: string | null
}

export function CreatorsSize({ size, sizeDate }: CreatorsSizeProps) {
  const { round } = useTiktokRound()
  const oldestRecentYear = Number(round.collectedAt.slice(0, 4)) - 1
  const year = sizeDate?.match(/20\d\d/)?.[0]
  const isOld = year !== undefined && Number(year) < oldestRecentYear

  return (
    <div className="grid justify-items-start gap-0.5 leading-snug">
      <p>{size ?? `tamanho ${NOT_INFORMED}`}</p>
      <p className="text-[11px] text-ink-3">{sizeDate ? `data: ${describeDate(sizeDate)}` : `data ${NOT_INFORMED}`}</p>
      {isOld && (
        <p className="rounded-1 border border-dashed border-attention px-1.5 text-[11px] font-bold text-attention">
          número antigo, de {year}
        </p>
      )}
    </div>
  )
}
