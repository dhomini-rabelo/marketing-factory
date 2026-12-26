import type { AnalysisMissingItem } from '@/api/models/linkedin-analysis'

export function AnalysisMissing({ items }: { items: AnalysisMissingItem[] }) {
  return (
    <ol className="grid gap-2">
      {items.map((item, index) => (
        <li key={item.title} data-falta={index + 1} className="grid grid-cols-[24px_minmax(0,1fr)] gap-2 rounded-3 bg-card p-3.5 shadow-1">
          <span className="font-brand text-[16px] font-extrabold text-brand">{index + 1}</span>
          <div className="grid gap-1.5">
            <p className="text-[14px] font-bold">{item.title}</p>
            <p className="whitespace-pre-line text-[13px] leading-snug">{item.text}</p>
            {item.answers && <p className="whitespace-pre-line text-[12px] text-ink-2">Responde: {item.answers}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}
