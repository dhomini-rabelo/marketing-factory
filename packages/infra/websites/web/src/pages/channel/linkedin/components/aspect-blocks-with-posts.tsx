import { Fragment } from 'react'
import { FindingRow } from '@/pages/channel/components/finding-row'
import { FindingPostLine } from '@/pages/channel/linkedin/components/finding-post-line'
import { findPostByUrl } from '@/pages/channel/linkedin/utils/find-post-by-url'
import type { CompetitorEntry } from '@/pages/channel/linkedin/utils/competitor-entries'
import type { FindingsByAspect } from '@/pages/channel/utils/group-findings-by-aspect'

type AspectBlocksWithPostsProps = {
  findingsByAspect: FindingsByAspect
  entries: CompetitorEntry[]
}

export function AspectBlocksWithPosts({ findingsByAspect, entries }: AspectBlocksWithPostsProps) {
  return (
    <div className="grid gap-4">
      {findingsByAspect.blocks.map((block) => (
        <section key={block.aspect} aria-label={block.label} className="overflow-hidden rounded-3 bg-card shadow-1">
          <div className="flex items-baseline gap-2.5 border-b border-line bg-code-bg px-[18px] py-3">
            <h3 className="text-[12.5px] font-bold uppercase tracking-[0.04em] text-ink-2">{block.label}</h3>
            <span className="text-[12.5px] text-ink-3">
              {block.findings.length === 1 ? '1 achado' : `${block.findings.length} achados`}
            </span>
          </div>
          <ul>
            {block.findings.map((grouped, index) => {
              const found = grouped.finding.kind === 'fact' ? findPostByUrl(entries, grouped.finding.url) : null
              return (
                <Fragment key={index}>
                  <FindingRow grouped={grouped} />
                  {found && <FindingPostLine post={found} />}
                </Fragment>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
