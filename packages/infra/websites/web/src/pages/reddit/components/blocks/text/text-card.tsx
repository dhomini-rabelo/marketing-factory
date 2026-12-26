import { CARD_CLASS } from '@/pages/reddit/components/blocks/card-class-names'
import { ProseBlocks } from '@/pages/reddit/components/blocks/text/prose-blocks'
import { cn } from '@/layout/utils/styles'
import type { ProseBlock } from '@/pages/reddit/utils/research-view'

type TextCardProps = {
  blocks: ProseBlock[]
  className?: string
}

export function TextCard({ blocks, className }: TextCardProps) {
  return (
    <div data-block="text-card" className={cn(CARD_CLASS, className)}>
      <ProseBlocks blocks={blocks} />
    </div>
  )
}
