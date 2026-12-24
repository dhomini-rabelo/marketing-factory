import type { ResearchNote } from '@/api/models/youtube-research'
import { cn } from '@/layout/utils/styles'
import { TextSegments } from '@/pages/youtube/components/text-segments'

type ResearchNotesProps = {
  notes: ResearchNote[]
  className?: string
}

export function ResearchNotes({ notes, className }: ResearchNotesProps) {
  if (notes.length === 0) return null

  return (
    <div className={cn('grid gap-1 text-[12.5px] leading-normal text-ink-2', className)}>
      {notes.map((note, index) => (
        <p key={index}>
          {note.title && <b className="mr-1.5 font-semibold text-ink">{note.title}.</b>}
          <TextSegments segments={note.body} />
        </p>
      ))}
    </div>
  )
}
