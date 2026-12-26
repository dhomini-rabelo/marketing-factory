import type { RepresentativePost } from '@/api/models/linkedin-competitor'
import { FormatChip } from '@/pages/channel/linkedin/components/format-chip'
import { MetricValue } from '@/pages/channel/linkedin/components/metric-value'
import { formatPostDate, splitTitle } from '@/pages/channel/linkedin/utils/calculos'
import { CELL_CLASS, HEAD_CELL_CLASS, NUMBER_CELL_CLASS, NUMBER_HEAD_CELL_CLASS } from '@/pages/seo/utils/table-styles'

type RepresentativePostsTableProps = {
  posts: RepresentativePost[]
}

export function RepresentativePostsTable({ posts }: RepresentativePostsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr>
            <th scope="col" className={HEAD_CELL_CLASS}>Data</th>
            <th scope="col" className={HEAD_CELL_CLASS}>Formato</th>
            <th scope="col" className={HEAD_CELL_CLASS}>Trecho</th>
            <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Reações</th>
            <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Comentários</th>
            <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Reposts</th>
            <th scope="col" className={HEAD_CELL_CLASS}>Link</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.url} data-post={post.url}>
              <td className={`${CELL_CLASS} whitespace-nowrap`}>{formatPostDate(post.publishedAt)}</td>
              <td className={CELL_CLASS}>
                <FormatChip format={post.format} />
              </td>
              <td className={`${CELL_CLASS} max-w-[420px]`}>
                <span className="line-clamp-2">{splitTitle(post.text).title}</span>
              </td>
              <td className={NUMBER_CELL_CLASS}>
                <MetricValue value={post.reactions} />
              </td>
              <td className={NUMBER_CELL_CLASS}>
                <MetricValue value={post.comments} />
              </td>
              <td className={NUMBER_CELL_CLASS}>
                <MetricValue value={post.reposts} />
              </td>
              <td className={CELL_CLASS}>
                <a href={post.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
                  abrir post
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
