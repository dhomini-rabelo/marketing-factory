import type { XPost } from '@/api/models/x-competitor'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { XPostInteractions } from '@/pages/x/components/competitor/performance/x-post-interactions'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { X_OPENING_LABELS } from '@/pages/x/utils/x-labels'

type XQuarterBestProps = {
  post: XPost
}

export function XQuarterBest({ post }: XQuarterBestProps) {
  return (
    <div className="grid gap-1.5">
      <p className="text-xs text-ink-2">
        Melhor post · {formatXDate(post.publishedAt)} · <XPostInteractions post={post} />
      </p>
      <XQuote
        text={post.text}
        language={post.language}
        translation={post.textPt}
        isTruncated={post.textTruncated}
      />
      <p className="text-[13px]">
        Abertura: {X_OPENING_LABELS[post.opening]} · Tema: {post.theme ?? 'não registrado'}
      </p>
      <p>
        <XExternalLink href={post.url}>Abrir no X</XExternalLink>
      </p>
    </div>
  )
}
