import type { LabelCount } from '@/api/models/linkedin-competitor'

type ChipListProps = {
  title: string
  items: LabelCount[]
}

export function ChipList({ title, items }: ChipListProps) {
  return (
    <div className="grid gap-1.5">
      <h5 className="text-[12px] font-bold text-ink-3">{title}</h5>
      <ul className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <li key={item.label} className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[12.5px]">
            {item.label}
            <b className="tabular-nums">{item.count}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}
