import type { InstagramBrandSheet } from '@/api/models/instagram'
import { listUnmeasured } from '@/pages/instagram-brand/utils/brand-sheet-labels'

export function BrandUnmeasuredList({ sheet }: { sheet: InstagramBrandSheet }) {
  return (
    <ul className="grid rounded-3 border border-line bg-card px-4 py-1 text-[13px]">
      {listUnmeasured(sheet).map((item) => (
        <li
          key={item.what}
          className="grid grid-cols-[220px_minmax(0,1fr)] items-baseline gap-x-3 border-b border-line py-2 last:border-b-0 max-md:grid-cols-1"
        >
          <b>{item.what}</b>
          <span className="text-ink-2">{item.reason}</span>
        </li>
      ))}
    </ul>
  )
}
