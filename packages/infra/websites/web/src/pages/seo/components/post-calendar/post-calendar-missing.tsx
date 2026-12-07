type PostCalendarMissingProps = {
  missing: string[]
}

export function PostCalendarMissing({ missing }: PostCalendarMissingProps) {
  if (missing.length === 0) return null

  return (
    <div className="grid gap-2">
      <p className="text-xs font-semibold text-ink-2">O que faltou</p>
      <ul className="grid gap-1.5">
        {missing.map((item, position) => (
          <li key={`${position}-${item}`} className="rounded-2 bg-bg p-2.5 text-[12.5px] leading-snug text-attention">
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
