import {
  XContentLanguage,
  XCreatorType,
  XDisclosure,
} from '@/api/models/x-round-document'
import {
  X_CREATOR_TYPE_LABELS,
  X_DISCLOSURE_LABELS,
  X_LANGUAGE_LABELS,
} from '@/pages/x/utils/x-labels'

export type XCreatorsListSelection = {
  tool: string
  type: string
  language: string
  disclosure: string
}

export const X_EMPTY_SELECTION: XCreatorsListSelection = {
  tool: '',
  type: '',
  language: '',
  disclosure: '',
}

type XCreatorsListFiltersProps = {
  tools: string[]
  selection: XCreatorsListSelection
  onChange: (selection: XCreatorsListSelection) => void
}

export function XCreatorsListFilters({ tools, selection, onChange }: XCreatorsListFiltersProps) {
  const fields = [
    {
      key: 'tool',
      label: 'Ferramenta',
      options: tools.map((tool) => [tool, tool]),
    },
    {
      key: 'type',
      label: 'Tipo',
      options: Object.values(XCreatorType).map((type) => [type, X_CREATOR_TYPE_LABELS[type]]),
    },
    {
      key: 'language',
      label: 'Idioma',
      options: Object.values(XContentLanguage).map((language) => [
        language,
        X_LANGUAGE_LABELS[language],
      ]),
    },
    {
      key: 'disclosure',
      label: 'Publicidade',
      options: Object.values(XDisclosure).map((disclosure) => [
        disclosure,
        X_DISCLOSURE_LABELS[disclosure],
      ]),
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
            onChange={(event) => onChange({ ...selection, [field.key]: event.target.value })}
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
    </div>
  )
}
