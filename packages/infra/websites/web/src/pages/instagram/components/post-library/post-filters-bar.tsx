import { PostFilterSelect } from '@/pages/instagram/components/post-library/post-filter-select'
import { usePostLibrary } from '@/pages/instagram/contexts/post-library-context'
import {
  ALL,
  INITIAL_SELECTION,
  isSelectionChanged,
  listFilterFields,
  type PostSelection,
  SORT_LABELS,
  type SortKey,
} from '@/pages/instagram/utils/post-filters'

const SORT_OPTIONS = Object.entries(SORT_LABELS).map(([value, label]) => ({ value, label }))

type PostFiltersBarProps = {
  selection: PostSelection
  onChange: (selection: PostSelection) => void
}

export function PostFiltersBar({ selection, onChange }: PostFiltersBarProps) {
  const { library } = usePostLibrary()
  const fields = listFilterFields(library.posts)
  const isFiltering = isSelectionChanged(selection)

  return (
    <div className="grid gap-2 rounded-3 bg-card p-3 shadow-1">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2 max-md:grid-cols-2">
        {fields.map((field) => (
          <PostFilterSelect
            key={field.key}
            label={field.label}
            value={selection.filters[field.key]}
            options={[{ value: ALL, label: field.allLabel }, ...field.options]}
            onChange={(value) =>
              onChange({ ...selection, filters: { ...selection.filters, [field.key]: value } })
            }
          />
        ))}
        <PostFilterSelect
          label="Ordenar por"
          value={selection.sort}
          options={SORT_OPTIONS}
          onChange={(value) => onChange({ ...selection, sort: value as SortKey })}
        />
      </div>
      {isFiltering && (
        <button
          type="button"
          className="justify-self-start text-[12.5px] font-semibold text-brand"
          onClick={() => onChange(INITIAL_SELECTION)}
        >
          limpar filtros e voltar aos temas
        </button>
      )}
    </div>
  )
}
