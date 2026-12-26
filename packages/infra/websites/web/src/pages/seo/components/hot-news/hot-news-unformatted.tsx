type HotNewsUnformattedProps = {
  text: string
}

export function HotNewsUnformatted({ text }: HotNewsUnformattedProps) {
  return (
    <div className="grid gap-2">
      <p role="alert" className="text-[13.5px] font-semibold text-attention">
        Notícias fora do formato: pesquise de novo pelo prompt
      </p>
      <pre className="whitespace-pre-wrap break-words text-[12.5px] text-ink-2">{text}</pre>
    </div>
  )
}
