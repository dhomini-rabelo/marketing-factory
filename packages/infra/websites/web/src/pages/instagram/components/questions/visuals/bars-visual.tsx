import type { InstagramBarsVisual } from '@/api/models/instagram'

type BarsVisualProps = {
  visual: InstagramBarsVisual
}

export function BarsVisual({ visual }: BarsVisualProps) {
  const largest = Math.max(...visual.bars.map((bar) => bar.value), 1)

  return (
    <div className="grid gap-2 rounded-3 bg-card p-3 shadow-1">
      <ul className="grid gap-1.5">
        {visual.bars.map((bar, position) => (
          <li
            key={position}
            className="grid grid-cols-[250px_minmax(0,1fr)_110px] items-center gap-2 text-[12.5px] max-md:grid-cols-[120px_minmax(0,1fr)_60px]"
          >
            <span className="leading-tight">
              {bar.label}
              {bar.note && <span className="block text-[11px] text-ink-3">{bar.note}</span>}
            </span>
            <span className="h-1.5 rounded-full bg-line">
              <span
                className="block h-full rounded-full bg-brand"
                style={{ width: `${(bar.value / largest) * 100}%` }}
              />
            </span>
            <b className="text-right tabular-nums">{bar.display}</b>
          </li>
        ))}
      </ul>
      <p className="text-[11.5px] text-ink-3">Amostra: {visual.sample}</p>
    </div>
  )
}
