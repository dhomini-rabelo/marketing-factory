import { X_INTEREST_LABELS } from '@/pages/x/utils/x-labels'
import {
  X_EMPTY_MENTION_SELECTION,
  X_UNCHECKED_INTEREST,
  XMentionLanguageOption,
  XMentionOrder,
  type XMentionSelection,
} from '@/pages/x/utils/x-mention-groups'

type XMentionFiltersProps = {
  companies: string[]
  topics: { value: string; label: string }[]
  selection: XMentionSelection
  order: XMentionOrder
  onSelectionChange: (selection: XMentionSelection) => void
  onOrderChange: (order: XMentionOrder) => void
}

const SELECT_CLASS_NAME = 'max-w-[220px] rounded-1 border border-line bg-card px-2 py-1'

const LANGUAGE_OPTIONS: Record<XMentionLanguageOption, string> = {
  [XMentionLanguageOption.PT]: 'Português',
  [XMentionLanguageOption.EN]: 'Inglês',
  [XMentionLanguageOption.OTHER]: 'Outros',
}

const ORDER_OPTIONS: Record<XMentionOrder, string> = {
  [XMentionOrder.NEWEST]: 'Mais novas',
  [XMentionOrder.INTERACTION]: 'Mais interação',
}

const INTEREST_OPTIONS = [
  ...Object.entries(X_INTEREST_LABELS),
  [X_UNCHECKED_INTEREST, 'interesse não conferido'],
]

export function XMentionFilters({
  companies,
  topics,
  selection,
  order,
  onSelectionChange,
  onOrderChange,
}: XMentionFiltersProps) {
  const fields = [
    {
      key: 'company' as const,
      label: 'Empresa',
      options: companies.map((name) => [name, name]),
      isShown: companies.length > 1,
    },
    {
      key: 'topic' as const,
      label: 'Assunto',
      options: topics.map(({ value, label }) => [value, label]),
      isShown: topics.length > 0,
    },
    {
      key: 'language' as const,
      label: 'Idioma',
      options: Object.entries(LANGUAGE_OPTIONS),
      isShown: true,
    },
    { key: 'interest' as const, label: 'Interesse', options: INTEREST_OPTIONS, isShown: true },
  ]
  const hasFilter = Object.values(selection).some(Boolean)

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px]">
      {fields
        .filter((field) => field.isShown)
        .map((field) => (
          <label key={field.key} className="flex items-center gap-1.5">
            <span className="text-ink-2">{field.label}</span>
            <select
              className={SELECT_CLASS_NAME}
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
          className={SELECT_CLASS_NAME}
          value={order}
          onChange={(event) => onOrderChange(event.target.value as XMentionOrder)}
        >
          {Object.entries(ORDER_OPTIONS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {hasFilter && (
        <button
          type="button"
          onClick={() => onSelectionChange(X_EMPTY_MENTION_SELECTION)}
          className="font-semibold text-brand underline"
        >
          Limpar filtros
        </button>
      )}
    </div>
  )
}
