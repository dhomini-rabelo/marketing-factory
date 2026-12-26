type NewsBadgeProps = {
  url: string
}

export function NewsBadge({ url }: NewsBadgeProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      title={`Gancho de notícia: ${url}`}
      className="inline-flex w-fit flex-none items-center rounded-full bg-ink px-1.5 py-px text-[10.5px] font-bold text-card hover:underline"
    >
      notícia
    </a>
  )
}
