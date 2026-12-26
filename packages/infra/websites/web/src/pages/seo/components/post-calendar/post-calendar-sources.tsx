type PostCalendarSourcesProps = {
  sources: string[]
}

export function PostCalendarSources({ sources }: PostCalendarSourcesProps) {
  if (sources.length === 0) return null

  return (
    <div className="grid gap-2">
      <p className="text-xs font-semibold text-ink-2">Baseado em</p>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-2">
        {sources.map((source, position) => (
          <li key={`${position}-${source}`} className="flex gap-2 rounded-2 bg-bg p-2.5">
            <span className="grid size-5 flex-none place-items-center rounded-full bg-brand-deep text-[11px] font-bold text-white">
              {position + 1}
            </span>
            <span className="text-[12.5px] leading-snug text-ink-2">{source}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
