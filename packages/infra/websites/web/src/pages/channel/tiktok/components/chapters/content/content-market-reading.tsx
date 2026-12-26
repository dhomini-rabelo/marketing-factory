import { TiktokStatementKind, type TiktokMarketReading } from '@/api/models/tiktok-round-data'
import { KindChip } from '@/pages/channel/tiktok/components/shared/kind-chip'

export function ContentMarketReading({ reading }: { reading: TiktokMarketReading }) {
  return (
    <div className="grid content-start gap-2.5 rounded-2 border border-line p-3.5 text-[13.5px] leading-relaxed">
      <p className="flex items-center gap-2 text-[11.5px] text-ink-3">
        <KindChip kind={TiktokStatementKind.HYPOTHESIS} /> leitura do Claude
      </p>
      <p>
        <b className="block text-support">O que a rodada sugere</b>
        {reading.suggests}
      </p>
      <p>
        <b className="block text-attention">O que ela não permite concluir</b>
        {reading.cannotConclude}
      </p>
    </div>
  )
}
