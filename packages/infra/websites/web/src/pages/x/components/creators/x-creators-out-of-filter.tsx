import type { XOutOfFilterPost } from '@/api/models/x-round-document'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { formatXDate } from '@/pages/x/utils/format-x-date'

type XCreatorsOutOfFilterProps = {
  posts: XOutOfFilterPost[]
}

export function XCreatorsOutOfFilter({ posts }: XCreatorsOutOfFilterProps) {
  const summary =
    posts.length === 1
      ? '1 referência fora do filtro'
      : `${posts.length} referências fora do filtro`

  return (
    <XDetails summary={summary}>
      <p className="text-ink-2">Estas referências não entram em nenhuma conta</p>
      <ul aria-label="Referências fora do filtro" className="grid gap-3">
        {posts.map((post) => (
          <li key={post.url} className="grid gap-1 [overflow-wrap:anywhere]">
            <XQuote text={post.text} language={null} />
            <p className="text-ink-2">
              {formatXDate(post.publishedAt)} · Por que ficou fora: {post.reason}
            </p>
            <p>
              <XExternalLink href={post.url}>Abrir no X</XExternalLink>
            </p>
          </li>
        ))}
      </ul>
    </XDetails>
  )
}
