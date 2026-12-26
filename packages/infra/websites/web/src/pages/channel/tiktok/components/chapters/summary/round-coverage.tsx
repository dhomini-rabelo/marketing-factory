import { BlockProgress } from '@/pages/channel/tiktok/components/chapters/summary/block-progress'
import { RoundGaps } from '@/pages/channel/tiktok/components/chapters/summary/round-gaps'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'

export function RoundCoverage() {
  const { round } = useTiktokRound()

  return (
    <section
      aria-label="Quanto foi coletado"
      className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-6 rounded-3 bg-card p-4 shadow-1"
    >
      <div className="grid content-start gap-2">
        <p className="text-[13px] text-ink-2">
          <b className="mr-1.5 font-brand text-[28px] font-extrabold text-ink">
            {round.done} de {round.total}
          </b>
          consultas feitas
        </p>
        {round.blocks.map((block) => (
          <BlockProgress key={block.block} block={block} />
        ))}
      </div>
      <RoundGaps />
    </section>
  )
}
