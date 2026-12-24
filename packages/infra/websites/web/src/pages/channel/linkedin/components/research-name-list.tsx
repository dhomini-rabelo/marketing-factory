type ResearchNameListProps = {
  list: string
  title: string
  names: string[]
}

export function ResearchNameList({ list, title, names }: ResearchNameListProps) {
  if (names.length === 0) return null

  return (
    <p data-lista={list} className="text-[13.5px] text-ink-2">
      <strong className="font-semibold text-ink">{title}</strong> {names.join(', ')}
    </p>
  )
}
