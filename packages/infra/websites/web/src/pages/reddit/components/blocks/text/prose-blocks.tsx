import { ProseBlockItem } from '@/pages/reddit/components/blocks/text/prose-block-item'
import { cn } from '@/layout/utils/styles'
import type { ProseBlock } from '@/pages/reddit/utils/research-view'

type ProseBlocksProps = {
  blocks: ProseBlock[]
  className?: string
}

export function ProseBlocks({ blocks, className }: ProseBlocksProps) {
  if (blocks.length === 0) return null

  return (
    <div
      className={cn(
        'min-w-0 columns-[420px] gap-8 text-[13px] leading-[1.55] wrap-break-word [column-rule:1px_solid_var(--color-line)]',
        '*:mb-2 *:last:mb-0 *:only:max-w-[80em] *:only:[column-span:all]',
        className,
      )}
    >
      {blocks.map((block, index) => (
        <ProseBlockItem key={index} block={block} />
      ))}
    </div>
  )
}
