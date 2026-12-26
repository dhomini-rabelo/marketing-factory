import { Fragment } from 'react'
import { ResearchAnchor } from '@/pages/reddit/components/blocks/text/research-anchor'
import type { RichText } from '@/pages/reddit/utils/research-view'

type RichTextContentProps = {
  content: RichText
}

export function RichTextContent({ content }: RichTextContentProps) {
  return content.map((node, index) => (
    <Fragment key={index}>
      {node.kind === 'text' && node.text}
      {node.kind === 'code' && <code className="rounded-[4px] bg-code-bg px-[3px] font-mono text-[0.92em]">{node.text}</code>}
      {node.kind === 'strong' && (
        <strong>
          <RichTextContent content={node.children} />
        </strong>
      )}
      {node.kind === 'emphasis' && (
        <em>
          <RichTextContent content={node.children} />
        </em>
      )}
      {node.kind === 'link' && (
        <ResearchAnchor link={node.link}>
          <RichTextContent content={node.children} />
        </ResearchAnchor>
      )}
    </Fragment>
  ))
}
