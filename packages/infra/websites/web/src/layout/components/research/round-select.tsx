export type RoundOption = { id: string; label: string }

type RoundSelectProps = {
  options: RoundOption[]
  selectedId: string | null
  onSelect: (roundId: string) => void
}

export function RoundSelect({ options, selectedId, onSelect }: RoundSelectProps) {
  return (
    <select
      aria-label="Rodada"
      className="max-w-full rounded-2 bg-card px-2 py-1 text-[12.5px] font-semibold shadow-1"
      value={selectedId ?? ''}
      onChange={(event) => onSelect(event.target.value)}
    >
      {selectedId === null && (
        <option value="" disabled>
          Escolha a rodada
        </option>
      )}
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
