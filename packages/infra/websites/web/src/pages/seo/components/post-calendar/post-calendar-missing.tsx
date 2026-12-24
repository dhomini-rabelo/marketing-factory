type PostCalendarMissingProps = {
  missing: string[]
}

export function PostCalendarMissing({ missing }: PostCalendarMissingProps) {
  if (missing.length === 0) return null

  return (
    <article aria-label="O que faltou" className="grid gap-3 rounded-3 bg-card p-4 shadow-1">
      <div className="grid gap-0.5">
        <h3 className="text-[15px] font-bold">O que faltou</h3>
        <p className="text-[12.5px] text-ink-3">Avisos sobre a pauta abaixo: o que não entrou na montagem do calendário</p>
      </div>
      <ul className="grid gap-2">
        {missing.map((item, position) => (
          <li
            key={`${position}-${item}`}
            className="rounded-2 border-l-[3px] border-attention bg-bg px-3 py-2.5 text-[13.5px] leading-snug text-ink-2"
          >
            {item}
          </li>
        ))}
      </ul>
    </article>
  )
}
