import { TiktokStatementKind } from '@/api/models/tiktok-round-data'
import { KIND_LABELS } from '@/pages/channel/tiktok/utils/evidence-labels'

const KIND_CLASSES: Record<TiktokStatementKind, string> = {
  [TiktokStatementKind.FACT]: 'bg-support-soft text-support',
  [TiktokStatementKind.HYPOTHESIS]: 'border border-dashed border-attention text-attention',
}

export function KindChip({ kind }: { kind: TiktokStatementKind }) {
  return <span className={`rounded-full px-2 py-px text-[11px] font-bold ${KIND_CLASSES[kind]}`}>{KIND_LABELS[kind]}</span>
}
