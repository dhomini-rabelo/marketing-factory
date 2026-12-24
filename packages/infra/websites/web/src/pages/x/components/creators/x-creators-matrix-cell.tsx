import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { X_CREATORS_LIST_FOCUS_KEY, type XCreatorsFilter } from '@/pages/x/utils/x-creators'
import { X_CREATOR_TYPE_LABELS } from '@/pages/x/utils/x-labels'
import { X_CREATORS_TAB } from '@/pages/x/utils/x-tab'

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

  const label = `${X_CREATOR_TYPE_LABELS[filter.type]}, ${filter.tool}: ${count}`

  function showCreators() {
    onSelect(filter)
    goTo(X_CREATORS_TAB, X_CREATORS_LIST_FOCUS_KEY)
  }

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isSelected}
      onClick={showCreators}
      className="min-w-8 cursor-pointer rounded-1 px-2 py-0.5 font-bold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-brand aria-pressed:bg-brand aria-pressed:text-card"
    >
      {count}
    </button>
  )
}
