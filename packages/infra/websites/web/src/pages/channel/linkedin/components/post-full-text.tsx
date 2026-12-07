import type { LinkedinPost } from '@/api/models/linkedin-competitor'
import { formatPostText } from '@/pages/channel/linkedin/utils/post-text'

type PostFullTextProps = {
  post: LinkedinPost
}

export function PostFullText({ post }: PostFullTextProps) {
  return (
    <div className="grid gap-1.5 border-l-[3px] border-support pl-3.5 text-[13px]">
      <p className="whitespace-pre-line break-words leading-relaxed">{formatPostText(post)}</p>
      {post.textTruncated && (
        <p className="text-[12px] text-attention">
          Texto cortado no limite do app; o texto inteiro está no arquivo da coleta. Abra o post para ler tudo.
        </p>
      )}
      {(post.hashtags.length > 0 || post.links.length > 0) && (
        <p className="flex flex-wrap gap-x-3 gap-y-0.5 text-[12px] text-ink-3">
          {post.hashtags.map((hashtag) => (
            <span key={hashtag}>{hashtag}</span>
          ))}
          {post.links.map((link) => (
            <a key={link} href={link} target="_blank" rel="noopener noreferrer" className="break-all text-brand">
              {link}
            </a>
          ))}
        </p>
      )}
      <a href={post.url} target="_blank" rel="noopener noreferrer" className="w-fit font-semibold text-brand">
        abrir o post no LinkedIn
      </a>
    </div>
  )
}
