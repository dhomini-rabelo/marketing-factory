import { TopicFilterButton } from '@/pages/youtube/components/chapters/topics/topic-filter-button'
import {
  TOPIC_VIDEO_ORDER_LABELS,
  type TopicVideoOrder,
  type TopicVideoSelection,
} from '@/pages/youtube/utils/topic-video-order'

const VERDICT_FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'performed', label: 'Renderam' },
  { value: 'underperformed', label: 'Não renderam' },
] as const

const LANGUAGE_FILTERS = [
  { value: 'pt', label: 'Português' },
  { value: 'en', label: 'Inglês' },
] as const

type TopicVideoControlsProps = {
  selection: TopicVideoSelection
  onChange: (selection: TopicVideoSelection) => void
}

export function TopicVideoControls({ selection, onChange }: TopicVideoControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <div role="group" aria-label="Resultado" className="flex flex-wrap gap-1.5">
        {VERDICT_FILTERS.map((filter) => (
          <TopicFilterButton
            key={filter.value}
            label={filter.label}
            isPressed={selection.verdict === filter.value}
            onClick={() => onChange({ ...selection, verdict: filter.value })}
          />
        ))}
      </div>
      <div role="group" aria-label="Idioma" className="flex flex-wrap gap-1.5">
        {LANGUAGE_FILTERS.map((filter) => (
          <TopicFilterButton
            key={filter.value}
            label={filter.label}
            isPressed={selection.language === filter.value}
            onClick={() => onChange({ ...selection, language: selection.language === filter.value ? 'all' : filter.value })}
          />
        ))}
      </div>
      <label className="flex items-center gap-1.5 text-[12px] text-ink-3">
        Ordenar por
        <select
          value={selection.order}
          className="rounded-full border border-line bg-card px-2 py-1 font-semibold text-ink"
          onChange={(event) => onChange({ ...selection, order: event.target.value as TopicVideoOrder })}
        >
          {Object.entries(TOPIC_VIDEO_ORDER_LABELS).map(([order, label]) => (
            <option key={order} value={order}>
              {label}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
