import type { Representative } from '@/api/models/linkedin-competitor'
import { EngagedPosts } from '@/pages/channel/linkedin/components/engaged-posts'
import {
  ENGAGEMENT_KINDS,
  POSTS_STATUS_LABELS,
  SENIORITY_LABELS,
  countEngagement,
  listEngagedPosts,
} from '@/pages/channel/linkedin/utils/calculos-pessoas'
import { CELL_CLASS, NUMBER_CELL_CLASS } from '@/pages/seo/utils/table-styles'

type RepresentativeRowProps = {
  representative: Representative
  postsRead: number
}

export function RepresentativeRow({ representative, postsRead }: RepresentativeRowProps) {
  const counts = countEngagement(representative)

  return (
    <tr data-representante={representative.name}>
      <td className={CELL_CLASS}>
        {representative.profileUrl ? (
          <a href={representative.profileUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
            {representative.name}
          </a>
        ) : (
          <b>{representative.name}</b>
        )}
        <span className="block text-[12px] text-ink-3">{representative.title}</span>
      </td>
      <td className={CELL_CLASS}>
        <span className="rounded-full border border-line px-2 py-px text-[11px] font-semibold text-ink-2">
          {SENIORITY_LABELS[representative.seniority]}
        </span>
      </td>
      {ENGAGEMENT_KINDS.map((kind) => (
        <td key={kind} className={NUMBER_CELL_CLASS}>{counts[kind]}</td>
      ))}
      <td className={NUMBER_CELL_CLASS}>
        <EngagedPosts posts={listEngagedPosts(representative)} postsRead={postsRead} />
      </td>
      <td className={CELL_CLASS}>{POSTS_STATUS_LABELS[representative.postsStatus]}</td>
    </tr>
  )
}
