import type { FilterOption } from '@/pages/instagram/utils/post-filters'

type PostFilterSelectProps = {
  label: string
  value: string
  options: FilterOption[]
  onChange: (value: string) => void
}

export function PostFilterSelect({ label, value, options, onChange }: PostFilterSelectProps) {
  return (
    <label className="grid min-w-0 gap-0.5 text-[11px] font-bold uppercase text-ink-3">
      {label}
      <select
        aria-label={label}
        value={value}
        className="w-full min-w-0 rounded-1 border border-field-border bg-card px-1.5 py-1 text-[12.5px] font-semibold text-ink"
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
