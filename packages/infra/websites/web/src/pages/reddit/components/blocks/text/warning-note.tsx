import { RichTextContent } from '@/pages/reddit/components/blocks/text/rich-text-content'
import type { RichText } from '@/pages/reddit/utils/research-view'

type WarningNoteProps = {
  text: RichText
}

export function WarningNote({ text }: WarningNoteProps) {
  return (
    <p role="note" className="min-w-0 rounded-2 border-l-4 border-attention bg-card px-3 py-2 text-[13px] font-semibold wrap-break-word shadow-1">
      <RichTextContent content={text} />
    </p>
  )
}
