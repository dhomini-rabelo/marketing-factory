type PostCalendarUnformattedProps = {
  text?: string
}

export function PostCalendarUnformatted({ text }: PostCalendarUnformattedProps) {
  return (
    <div className="grid gap-2 rounded-3 bg-card px-4 py-3 shadow-1">
      <p role="alert" className="text-[13.5px] font-semibold text-attention">
        Calendário fora do formato: gere de novo pelo prompt
      </p>
      {text !== undefined && (
        <pre className="whitespace-pre-wrap break-words text-[12.5px] text-ink-2">{text}</pre>
      )}
    </div>
  )
}
