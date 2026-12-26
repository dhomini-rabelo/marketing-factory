type ResearchNameListProps = {
  list: string
  title: string
  names: string[]
}

export function ResearchNameList({ list, title, names }: ResearchNameListProps) {
  if (names.length === 0) return null

  const joinedNames = names.join(', ')

  return (
    <p data-lista={list} title={`${title} ${joinedNames}`} className="line-clamp-2 text-[13px] text-ink-2">
      <strong className="font-semibold text-ink">{title}</strong> {joinedNames}
    </p>
  )
}
