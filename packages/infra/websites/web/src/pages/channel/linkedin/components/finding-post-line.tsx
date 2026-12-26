import { useState } from 'react'
import { FormatChip } from '@/pages/channel/linkedin/components/format-chip'
import { PostFullText } from '@/pages/channel/linkedin/components/post-full-text'
import { PostMetrics } from '@/pages/channel/linkedin/components/post-metrics'
import { formatPostDate, splitTitle } from '@/pages/channel/linkedin/utils/calculos'
import type { LinkedinPost } from '@/api/models/linkedin-competitor'

type FindingPostLineProps = {
  post: LinkedinPost
}

export function FindingPostLine({ post }: FindingPostLineProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <li data-post={post.url} className="grid gap-2 border-t border-dashed border-line bg-code-bg px-[18px] py-2.5 text-[13px]">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-[11px] font-bold uppercase tracking-[0.04em] text-ink-3">Post que sustenta</span>
        <FormatChip format={post.format} />
        <span className="text-[12px] text-ink-3">{formatPostDate(post.publishedAt)}</span>
        <PostMetrics post={post} />
        <button type="button" className="ml-auto text-[12.5px] font-semibold text-brand" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? 'recolher' : 'ver o texto completo'}
        </button>
      </div>
      {isOpen ? <PostFullText post={post} /> : <p className="line-clamp-1 font-semibold">{splitTitle(post.text).title}</p>}
    </li>
  )
}
