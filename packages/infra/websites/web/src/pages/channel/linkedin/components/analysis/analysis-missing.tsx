import type { AnalysisMissingItem } from '@/api/models/linkedin-analysis'

export function AnalysisMissing({ items }: { items: AnalysisMissingItem[] }) {
  return (
    <ol className="grid list-decimal gap-2 pl-5 text-[13px]">
      {items.map((item) => (
        <li key={item.title}>
          <p className="font-bold">{item.title}</p>
          <p className="whitespace-pre-line text-ink-2">{item.text}</p>
          {item.answers && <p className="text-[12px] text-ink-3">Responde: {item.answers}</p>}
        </li>
      ))}
    </ol>
  )
}
