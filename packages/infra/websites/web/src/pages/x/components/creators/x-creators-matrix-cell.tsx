import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { X_CREATORS_LIST_FOCUS_KEY, type XCreatorsFilter } from '@/pages/x/utils/x-creators'
import { X_CREATOR_TYPE_LABELS, X_LANGUAGE_LABELS } from '@/pages/x/utils/x-labels'
import { X_CREATORS_DESTINATION } from '@/pages/x/utils/x-destination'

const X_MATRIX_LEVEL_CLASS_NAMES: Record<number, string> = {
  1: 'bg-brand-soft text-brand-deep',
  2: 'bg-[#c3c4f7] text-ink',
  3: 'bg-brand text-on-brand',
}
const STRONGEST_LEVEL = 3

type XCreatorsMatrixCellProps = {
  filter: XCreatorsFilter
  count: number
  isSelected: boolean
  onSelect: (filter: XCreatorsFilter) => void
}

export function XCreatorsMatrixCell({
  filter,
  count,
  isSelected,
  onSelect,
}: XCreatorsMatrixCellProps) {
  const { goTo } = useXNavigation()

  if (count === 0) {
    return <span className="text-ink-3">·</span>
  }

  const label = `${X_CREATOR_TYPE_LABELS[filter.type]}, ${X_LANGUAGE_LABELS[filter.language]}: ${count}`

  const level = Math.min(count, STRONGEST_LEVEL)

  function showCreators() {
    onSelect(filter)
    goTo(X_CREATORS_DESTINATION, X_CREATORS_LIST_FOCUS_KEY)
  }

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isSelected}
      data-level={level}
      onClick={showCreators}
      className={`w-full min-w-12 cursor-pointer rounded-1 py-1.5 font-bold hover:underline focus-visible:outline-2 focus-visible:outline-brand aria-pressed:outline-3 aria-pressed:outline-offset-1 aria-pressed:outline-ink ${X_MATRIX_LEVEL_CLASS_NAMES[level]}`}
    >
      {count}
    </button>
  )
}
