type XShowAllPostsButtonProps = {
  total: number
  onClick: () => void
}

export function XShowAllPostsButton({ total, onClick }: XShowAllPostsButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="justify-self-start font-semibold text-brand underline"
    >
      Ver os {total} posts
    </button>
  )
}
