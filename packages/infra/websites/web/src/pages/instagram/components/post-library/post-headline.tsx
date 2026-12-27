import type { InstagramLibraryPost } from '@/api/models/instagram'
import { describeHeadline } from '@/pages/instagram/utils/post-labels'

type PostHeadlineProps = {
  post: InstagramLibraryPost
}

export function PostHeadline({ post }: PostHeadlineProps) {
  const headline = describeHeadline(post)

  if (!headline) return <span className="text-[13px] text-ink-3">primeira frase não medida</span>

  return (
    <>
      <span className="block text-[10.5px] text-ink-3">{headline.source}</span>
      <span className="line-clamp-2 break-words text-[13.5px] font-semibold leading-snug">
        {headline.isQuote ? `“${headline.text}”` : headline.text}
      </span>
    </>
  )
}
