import type { ReactNode } from 'react'

type CollapsedBlockProps = {
  id: string
  summary: ReactNode
  isChapterBlock?: boolean
  children: ReactNode
}

export function CollapsedBlock({ id, summary, isChapterBlock, children }: CollapsedBlockProps) {
  return (
    <details
      id={id}
      data-chapter-block={isChapterBlock || undefined}
      className="scroll-mt-16 rounded-3 border border-line px-4 py-3 max-xl:scroll-mt-24"
    >
      <summary className="cursor-pointer text-[14px] font-bold">{summary}</summary>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 pt-3">{children}</div>
    </details>
  )
}
