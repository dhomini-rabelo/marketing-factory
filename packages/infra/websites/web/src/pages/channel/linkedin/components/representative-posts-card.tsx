import type { Representative } from '@/api/models/linkedin-competitor'
import { RepresentativePostsTable } from '@/pages/channel/linkedin/components/representative-posts-table'
import { RepresentativeReading } from '@/pages/channel/linkedin/components/representative-reading'
import { POSTS_STATUS_LABELS, POSTS_STATUS_NOTES, SENIORITY_LABELS } from '@/pages/channel/linkedin/utils/calculos-pessoas'

type RepresentativePostsCardProps = {
  representative: Representative
}

export function RepresentativePostsCard({ representative }: RepresentativePostsCardProps) {
  const { postsStatus } = representative

  return (
    <article
      data-representante={representative.name}
      data-posts-status={postsStatus}
      className="grid gap-2.5 rounded-2 border border-line p-3.5"
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h4 className="text-[14px] font-bold">{representative.name}</h4>
        <span className="text-[12.5px] text-ink-3">{representative.title}</span>
        <span className="rounded-full border border-line px-2 py-px text-[11px] font-semibold text-ink-2">
          {SENIORITY_LABELS[representative.seniority]}
        </span>
        <span className="ml-auto text-[12px] font-semibold text-ink-2">{POSTS_STATUS_LABELS[postsStatus]}</span>
      </header>
      {postsStatus !== 'read' && (
        <p className="rounded-2 border border-dashed border-line bg-page px-3 py-2 text-[12.5px] italic text-ink-3">
          {POSTS_STATUS_NOTES[postsStatus]}
        </p>
      )}
      {postsStatus === 'read' && (
        <>
          <RepresentativeReading representative={representative} />
          <RepresentativePostsTable posts={representative.posts} />
        </>
      )}
    </article>
  )
}
