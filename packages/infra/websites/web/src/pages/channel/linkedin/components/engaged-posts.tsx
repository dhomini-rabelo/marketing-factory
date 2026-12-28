import { ENGAGEMENT_LABELS, type EngagedPost } from '@/pages/channel/linkedin/utils/calculos-pessoas'
import { isHttpUrl } from '@/pages/channel/utils/is-http-url'

const KINDS_FORMAT = new Intl.ListFormat('pt-BR')

type EngagedPostsProps = {
  posts: EngagedPost[]
  postsRead: number
}

export function EngagedPosts({ posts, postsRead }: EngagedPostsProps) {
  const summary = `${posts.length} de ${postsRead}`

  if (posts.length === 0) return summary

  return (
    <details>
      <summary className="cursor-pointer">{summary}</summary>
      <ul className="mt-1 grid gap-1 text-left text-[12px]">
        {posts.map((post, index) => {
          const kinds = KINDS_FORMAT.format(post.kinds.map((kind) => ENGAGEMENT_LABELS[kind].toLowerCase()))
          const label = `post ${index + 1}: ${kinds}`

          return (
            <li key={post.url}>
              {isHttpUrl(post.url) ? (
                <a href={post.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
                  {label}
                </a>
              ) : (
                <span className="break-all">{`${label} (${post.url})`}</span>
              )}
            </li>
          )
        })}
      </ul>
    </details>
  )
}
