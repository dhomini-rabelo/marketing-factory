import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { XTableCard } from '@/pages/x/components/common/x-table-card'
import type { XCompetitor } from '@/api/models/x'
import { DataTable } from '@/layout/components/research/data-table'
import { ExpandableRow } from '@/layout/components/research/expandable-row'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XCompactPostList } from '@/pages/x/components/competitor/performance/x-compact-post-list'
import { listXDestinations } from '@/pages/x/utils/x-link-destinations'

type XDestinationTableProps = {
  competitor: XCompetitor
}

export function XDestinationTable({ competitor }: XDestinationTableProps) {
  const posts = competitor.posts.filter((post) => !post.isRepost)
  const rows = listXDestinations(posts)
  const withoutLink = posts.filter((post) => post.links.length === 0).length

  if (posts.length === 0) {
    return <XReason field="posts" limits={competitor.limits} isCard />
  }

  if (rows.length === 0) {
    return <p className={X_EMPTY_CARD_CLASS_NAME}>Nenhum dos {posts.length} posts lidos tem link.</p>
  }

  return (
    <div className="grid gap-2">
      <XTableCard>
        <DataTable
          label={`Destinos dos links de ${competitor.name}`}
          columns={['Destino', 'Posts', 'No post', 'Na primeira resposta', 'Ofertas', '']}
          hasActionColumn
        >
          {rows.map((row) => (
            <ExpandableRow
              key={row.label}
              actionLabel="posts"
              cells={[
                row.label,
                row.posts.length,
                row.inPost,
                row.inFirstReply,
                row.offers.join(', ') || 'não registrada',
              ]}
            >
              <ul className="grid gap-1">
                {row.urls.map((url) => (
                  <li key={url}>
                    <XExternalLink href={url}>{url}</XExternalLink>
                  </li>
                ))}
              </ul>
              <XCompactPostList posts={row.posts} />
            </ExpandableRow>
          ))}
        </DataTable>
      </XTableCard>
      <p className="text-[12px] text-ink-3">
        Posts sem link: {withoutLink} de {posts.length}
      </p>
    </div>
  )
}
