type ShowMoreButtonProps = {
  hiddenCount: number
  isExpanded: boolean
  onClick: () => void
}

export function ShowMoreButton({ hiddenCount, isExpanded, onClick }: ShowMoreButtonProps) {
  if (hiddenCount === 0) return null

  return (
    <button
      type="button"
      aria-expanded={isExpanded}
      className="justify-self-start text-[12.5px] font-semibold text-brand"
      onClick={onClick}
    >
      {isExpanded ? 'mostrar menos' : `ver mais ${hiddenCount}`}
    </button>
  )
}
