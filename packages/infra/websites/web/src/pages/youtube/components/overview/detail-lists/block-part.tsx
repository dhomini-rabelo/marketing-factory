import type { ReactNode } from 'react'

type BlockPartProps = {
  title: string
  note?: ReactNode
  children: ReactNode
}

export function BlockPart({ title, note, children }: BlockPartProps) {
  return (
    <div className="border-t border-line">
      <div className="flex flex-wrap items-baseline gap-x-2 px-4 pt-2.5 pb-1.5">
        <h4 className="text-[13px] font-bold">{title}</h4>
        {note && <span className="text-xs text-ink-3">{note}</span>}
      </div>
      {children}
    </div>
  )
}
