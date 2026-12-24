import type { XPost } from '@/api/models/x-competitor'
import { XQuote } from '@/pages/x/components/common/x-quote'

type XRepliedPostProps = {
  post?: XPost
}

export function XRepliedPost({ post }: XRepliedPostProps) {
  if (!post) {
    return <p className="text-xs text-ink-2">O post respondido não foi gravado</p>
  }

  return (
    <div className="grid gap-1">
      <p className="text-xs text-ink-2">Post respondido</p>
      <XQuote text={post.text} language={post.language} translation={post.textPt} />
    </div>
  )
}
