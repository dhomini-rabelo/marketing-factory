import type { TiktokRoundDetails } from '@/api/models/tiktok'

export function BlockProgress({ block }: { block: TiktokRoundDetails['blocks'][number] }) {
  return (
    <div className="grid grid-cols-[170px_1fr_44px] items-center gap-2 text-[12.5px]">
      <span>{block.block}</span>
      <span className="h-1.5 overflow-hidden rounded-full bg-line">
        <i className="block h-full bg-brand" style={{ width: `${(block.done / block.total) * 100}%` }} />
      </span>
      <b className="text-right tabular-nums">
        {block.done}/{block.total}
      </b>
    </div>
  )
}
