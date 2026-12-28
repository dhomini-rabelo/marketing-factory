import type { InstagramUnconfirmedPost } from '@/api/models/instagram'
import { UnconfirmedPostRow } from '@/pages/instagram/components/post-library/unconfirmed-post-row'
import { formatAmount } from '@/pages/instagram/utils/format'

type UnconfirmedPostsProps = {
  posts: InstagramUnconfirmedPost[]
}

export function UnconfirmedPosts({ posts }: UnconfirmedPostsProps) {
  if (posts.length === 0) return null

  return (
    <details className="mt-5 min-w-0 rounded-lg border border-line bg-card px-4 py-3">
      <summary className="cursor-pointer">
        <span className="font-brand text-[17px] font-extrabold">Posts sem tema confirmado</span>
        <span className="ml-2.5 text-[12.5px] text-ink-3">
          {formatAmount({ value: posts.length, singular: 'post', plural: 'posts' })}
        </span>
      </summary>
      <p className="mt-2 text-[12.5px] text-ink-2">
        Foram gravados, mas nenhum tema foi confirmado. Não entram nas contagens por tema.
      </p>
      <ul className="mt-2">
        {posts.map((post) => (
          <UnconfirmedPostRow key={post.code} post={post} />
        ))}
      </ul>
    </details>
  )
}
