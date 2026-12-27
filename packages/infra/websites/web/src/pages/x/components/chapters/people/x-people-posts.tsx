import { useRef } from 'react'
import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { XTableCard } from '@/pages/x/components/common/x-table-card'
import { XShowAllPostsButton } from '@/pages/x/components/common/x-show-all-posts-button'
import { useXCappedPosts } from '@/pages/x/hooks/use-x-capped-posts'
import type { XCompetitor } from '@/api/models/x'
import { DataTable } from '@/layout/components/research/data-table'
import { XPeoplePart } from '@/pages/x/components/chapters/people/x-people-part'
import {
  X_PERSON_POST_COLUMNS,
  XPersonPost,
} from '@/pages/x/components/competitor/people/x-person-post'
import { getXInteractions, listXWorkPosts } from '@/pages/x/utils/x-people'

type XPeoplePostsProps = {
  competitors: XCompetitor[]
  hasManyCompanies: boolean
}

export function XPeoplePosts({ competitors, hasManyCompanies }: XPeoplePostsProps) {
  return (
    <XPeoplePart
      part="posts"
      title="O que rendeu"
      note="Posts sobre a empresa, o produto ou o mercado, por interações"
    >
      {competitors.map((competitor) => (
        <XCompanyPosts
          key={competitor.name}
          competitor={competitor}
          isCapped={hasManyCompanies}
        />
      ))}
    </XPeoplePart>
  )
}

type XCompanyPostsProps = {
  competitor: XCompetitor
  isCapped: boolean
}

function XCompanyPosts({ competitor, isCapped }: XCompanyPostsProps) {
  const { name, representatives, signals } = competitor
  const rows = representatives
    .flatMap((person) => listXWorkPosts(person).map((post) => ({ person, post })))
    .sort(
      (first, second) =>
        (getXInteractions(second.post) ?? -1) - (getXInteractions(first.post) ?? -1),
    )
  const ref = useRef<HTMLDivElement>(null)
  const {
    state: { visibleItems, isCollapsed },
    actions: { showAll },
  } = useXCappedPosts(ref, rows, (row) => row.post.url, isCapped)

  return (
    <div ref={ref} className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
      <h4 className="font-bold">{name}</h4>
      {rows.length === 0 && (
        <p className={X_EMPTY_CARD_CLASS_NAME}>
          Nenhum post sobre a empresa ou o mercado entre os guardados.
        </p>
      )}
      {rows.length > 0 && (
        <XTableCard>
          <DataTable
            label={`O que rendeu em ${name}`}
            columns={X_PERSON_POST_COLUMNS}
            hasActionColumn
            isStackedOnMobile
          >
            {visibleItems.map(({ person, post }) => (
              <XPersonPost key={post.url} person={person} post={post} signals={signals} />
            ))}
          </DataTable>
        </XTableCard>
      )}
      {isCollapsed && <XShowAllPostsButton total={rows.length} onClick={showAll} />}
    </div>
  )
}
