import type { ResearchTranscript } from '@/api/models/research-material'
import { formatSegmentStart } from '@/layout/utils/research/research-material'

export function ResearchMaterialTranscript({ transcript }: { transcript: ResearchTranscript }) {
  const { language, origin, segments } = transcript

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5 rounded-2 bg-code-bg p-3">
      <p className="text-xs text-ink-3">
        Idioma: {language ?? 'não informado'} · Origem: {origin ?? 'não informada'}
      </p>
      <ol className="grid grid-cols-[minmax(0,1fr)] gap-1">
        {segments.map((segment, position) => (
          <li key={position} className="flex gap-2">
            <span className="shrink-0 tabular-nums text-ink-3">{formatSegmentStart(segment.startSeconds)}</span>
            <span className="min-w-0">{segment.text}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
