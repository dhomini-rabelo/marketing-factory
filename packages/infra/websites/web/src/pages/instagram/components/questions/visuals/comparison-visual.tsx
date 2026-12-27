import type { InstagramComparisonVisual } from '@/api/models/instagram'

type ComparisonVisualProps = {
  visual: InstagramComparisonVisual
}

export function ComparisonVisual({ visual }: ComparisonVisualProps) {
  return (
    <div className="grid grid-cols-2 gap-3 max-md:grid-cols-[minmax(0,1fr)]">
      {visual.sides.map((side) => (
        <div key={side.label} className="grid content-start gap-1 rounded-3 bg-card p-3 shadow-1">
          <h4 className="text-[11px] font-bold uppercase text-ink-3">{side.label}</h4>
          <ul>
            {side.entries.map((entry) => (
              <li
                key={`${entry.tag}-${entry.title}`}
                className="border-t border-line py-1.5 first:border-t-0"
              >
                <details>
                  <summary className="cursor-pointer text-[13px] leading-snug">
                    {entry.tag && (
                      <span className="mr-1.5 text-[11px] font-bold uppercase text-ink-3">
                        {entry.tag}
                      </span>
                    )}
                    <span className="font-semibold">{entry.title}</span>
                  </summary>
                  <p className="pl-4 pt-1.5 text-[12.5px] text-ink-2">{entry.detail}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
