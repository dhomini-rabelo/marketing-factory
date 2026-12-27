type QuestionSourceLinkProps = {
  url: string
  label: string
}

export function QuestionSourceLink({ url, label }: QuestionSourceLinkProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="break-all text-[11.5px] font-semibold text-brand"
    >
      {label} ↗
    </a>
  )
}
