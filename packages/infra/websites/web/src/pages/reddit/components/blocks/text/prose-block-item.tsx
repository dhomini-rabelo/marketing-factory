import { RichTextContent } from '@/pages/reddit/components/blocks/text/rich-text-content'
import { cn } from '@/layout/utils/styles'
import type { ProseBlock } from '@/pages/reddit/utils/research-view'

type ProseBlockItemProps = {
  block: ProseBlock
}

export function ProseBlockItem({ block }: ProseBlockItemProps) {
  if (block.kind === 'list') {
    const ListTag = block.ordered ? 'ol' : 'ul'

    return (
      <ListTag className={cn('grid gap-0.5 pl-[18px]', block.ordered ? 'list-decimal' : 'list-disc')}>
        {block.items.map((item, index) => (
          <li key={index} className="break-inside-avoid">
            <RichTextContent content={item} />
          </li>
        ))}
      </ListTag>
    )
  }

  if (block.kind === 'quote') {
    return (
      <blockquote className="break-inside-avoid border-l-3 border-line pl-2.5 text-ink-2">
        <RichTextContent content={block.text} />
      </blockquote>
    )
  }

  return (
    <p
      className={cn(
        'break-inside-avoid',
        block.kind === 'warning' && 'rounded-2 border-l-4 border-attention bg-code-bg px-3 py-2 font-semibold',
      )}
    >
      <RichTextContent content={block.text} />
    </p>
  )
}
