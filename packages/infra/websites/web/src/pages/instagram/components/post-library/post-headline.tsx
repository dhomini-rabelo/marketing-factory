import type { InstagramLibraryPost } from '@/api/models/instagram'
import { describeHeadline } from '@/pages/instagram/utils/post-labels'

type PostHeadlineProps = {
  post: InstagramLibraryPost
}

export function PostHeadline({ post }: PostHeadlineProps) {
  const headline = describeHeadline(post)

  if (!headline) return <p className="text-[13px] text-ink-3">primeira frase não medida</p>

  return (
    <div>
      <p className="text-[10.5px] text-ink-3">{headline.source}</p>
      <p className="line-clamp-2 break-words text-[13.5px] font-semibold leading-snug">
        {headline.isQuote ? `“${headline.text}”` : headline.text}
      </p>
    </div>
  )
}
