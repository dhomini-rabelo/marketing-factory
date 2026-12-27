import { type XPost, XOpening, XPostFormat, XPostSource } from '@/api/models/x-competitor'
import {
  listXThemeOptions,
  X_POST_ORDER_LABELS,
  X_POST_ORIGIN_LABELS,
  XPostOrder,
  type XPostSelection,
} from '@/pages/x/utils/x-all-posts'
import { X_FORMAT_LABELS, X_OPENING_LABELS } from '@/pages/x/utils/x-labels'

type XAllPostsFiltersProps = {
  posts: XPost[]
  selection: XPostSelection
  order: XPostOrder
  onSelectionChange: (selection: XPostSelection) => void
  onOrderChange: (order: XPostOrder) => void
}

export function XAllPostsFilters({
  posts,
  selection,
  order,
  onSelectionChange,
  onOrderChange,
}: XAllPostsFiltersProps) {
  const fields = [
    {
      key: 'opening',
      label: 'Abertura',
      options: Object.values(XOpening).map((value) => [value, X_OPENING_LABELS[value]]),
    },
    {
      key: 'format',
      label: 'Formato',
      options: Object.values(XPostFormat).map((value) => [value, X_FORMAT_LABELS[value]]),
    },
    { key: 'theme', label: 'Tema', options: listXThemeOptions(posts) },
    {
      key: 'origin',
      label: 'Origem',
      options: Object.values(XPostSource).map((value) => [value, X_POST_ORIGIN_LABELS[value]]),
    },
  ] as const

  return (
    <div className="flex flex-wrap gap-x-3 gap-y-2 text-[13px]">
      {fields.map((field) => (
        <label key={field.key} className="flex items-center gap-1.5">
          <span className="text-ink-2">{field.label}</span>
          <select
            className="rounded-1 border border-line bg-card px-2 py-1"
            value={selection[field.key]}
            onChange={(event) =>
              onSelectionChange({ ...selection, [field.key]: event.target.value })
            }
          >
            <option value="">Todos</option>
            {field.options.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      ))}
      <label className="flex items-center gap-1.5">
        <span className="text-ink-2">Ordem</span>
        <select
          className="rounded-1 border border-line bg-card px-2 py-1"
          value={order}
          onChange={(event) => onOrderChange(event.target.value as XPostOrder)}
        >
          {Object.values(XPostOrder).map((value) => (
            <option key={value} value={value}>
              {X_POST_ORDER_LABELS[value]}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
