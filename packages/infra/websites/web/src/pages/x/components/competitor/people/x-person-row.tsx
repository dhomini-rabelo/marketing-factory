import { type MouseEvent, useId } from 'react'
import type { XRepresentative } from '@/api/models/x-competitor'
import { cn } from '@/layout/utils/styles'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { X_PEOPLE_COLUMNS_CLASS_NAME } from '@/pages/x/components/competitor/people/x-people-class-names'
import { XPersonProof } from '@/pages/x/components/competitor/people/x-person-proof'
import {
  X_TABLE_CELL_LABEL_CLASS_NAME,
  X_TABLE_ROW_CLASS_NAME,
} from '@/pages/x/components/competitor/x-table-class-names'
import { formatXCount } from '@/pages/x/utils/format-x-number'
import { useXPersonProof } from '@/pages/x/hooks/use-x-person-proof'
import { rankXPersonPosts, X_VISIBLE_PERSON_POSTS } from '@/pages/x/utils/x-people'
import { getXInteractions } from '@/pages/x/utils/x-mentions'

type XPersonRowProps = {
  person: XRepresentative
}

export function XPersonRow({ person }: XPersonRowProps) {
  const posts = rankXPersonPosts(person.posts).slice(0, X_VISIBLE_PERSON_POSTS)
  const best = posts[0]
  const proofId = useId()
  const {
    state: { isOpen },
    actions: { toggleProof },
  } = useXPersonProof(posts)

  function handleRowClick(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target as Element).closest('a')) {
      toggleProof()
    }
  }

  return (
    <li className={X_TABLE_ROW_CLASS_NAME}>
      <div
        onClick={handleRowClick}
        className={cn('grid cursor-pointer px-3.5 py-3', X_PEOPLE_COLUMNS_CLASS_NAME)}
      >
        <div>
          <p>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={proofId}
              className="inline-flex items-center gap-1 rounded-1 text-left font-bold focus-visible:outline-2 focus-visible:outline-brand"
            >
              <span aria-hidden className="text-ink-3">
                {isOpen ? '▾' : '▸'}
              </span>
              {person.name}
            </button>{' '}
            <XExternalLink href={person.url}>@{person.handle}</XExternalLink>
          </p>
          <p className="text-xs text-ink-2">
            {person.role ?? 'cargo não mostrado'} · seguidores:{' '}
            {formatXCount(person.followers, person.followersApproximate)}
          </p>
        </div>
        <p>
          <span className={X_TABLE_CELL_LABEL_CLASS_NAME}>Assunto: </span>
          {person.mainTopic ?? 'não mostrado'}
        </p>
        {best && (
          <p className="line-clamp-2">
            <span className={X_TABLE_CELL_LABEL_CLASS_NAME}>Melhor post: </span>
            {best.text}
          </p>
        )}
        {!best && <p>Nenhum post sobre a empresa ou o mercado nos 12 meses</p>}
        <p>
          <span className={X_TABLE_CELL_LABEL_CLASS_NAME}>Interações: </span>
          {formatXCount(best ? getXInteractions(best) : null, best?.metricsApproximate)}
        </p>
      </div>
      <div id={proofId} hidden={!isOpen}>
        <XPersonProof person={person} posts={posts} />
      </div>
    </li>
  )
}
