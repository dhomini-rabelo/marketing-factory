import type { InstagramSummaryFinding } from '@/api/models/instagram'
import { FindingPost } from '@/pages/instagram/components/summary/finding-post'

export function FindingCard({ finding }: { finding: InstagramSummaryFinding }) {
  return (
    <li className="grid content-start gap-1.5 rounded-3 bg-card p-3.5 shadow-1">
      <p className="text-[14.5px] font-bold leading-snug">{finding.title}</p>
      {finding.detail && <p className="text-[12.5px] text-ink-2">{finding.detail}</p>}
      <ul className="grid gap-1 text-[11.5px] text-ink-3">
        {finding.posts.map((post) => (
          <FindingPost key={post.code} source={post} />
        ))}
      </ul>
    </li>
  )
}
