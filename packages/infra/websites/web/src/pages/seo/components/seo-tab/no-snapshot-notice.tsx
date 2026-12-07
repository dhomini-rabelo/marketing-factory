type NoSnapshotNoticeProps = {
  href: string
  linkLabel: string
  text: string
}

export function NoSnapshotNotice({ href, linkLabel, text }: NoSnapshotNoticeProps) {
  return (
    <p className="rounded-3 bg-card px-4 py-3 text-[13.5px] text-ink-2 shadow-1">
      {text}{' '}
      <a href={href} className="font-semibold text-brand hover:underline">
        {linkLabel}
      </a>
    </p>
  )
}
