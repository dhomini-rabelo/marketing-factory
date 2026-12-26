import { SegmentBlock } from '@/pages/reddit/components/blocks/segment-block'
import { RichTextContent } from '@/pages/reddit/components/blocks/text/rich-text-content'
import { formatCount } from '@/pages/reddit/utils/format-count'
import type { GroupView } from '@/pages/reddit/utils/research-view'

type GroupBlockProps = {
  group: GroupView
  openQuestionsHref: string
}

export function GroupBlock({ group, openQuestionsHref }: GroupBlockProps) {
  if (group.kind === 'open-questions') {
    return (
      <p className="text-xs">
        <a href={openQuestionsHref} className="font-semibold text-brand hover:underline">
          O que não dá para saber nesta parte: {formatCount(group.count, 'pergunta', 'perguntas')}
        </a>
      </p>
    )
  }

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3">
      {group.title && (
        <h3 className="mt-1 text-sm font-bold">
          <RichTextContent content={group.title} />
        </h3>
      )}
      {group.segments.map((segment, index) => (
        <SegmentBlock key={index} segment={segment} />
      ))}
    </div>
  )
}
