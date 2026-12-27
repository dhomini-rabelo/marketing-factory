import { XSeal } from '@/pages/x/components/common/x-seal'
import type { XLimits, XPost } from '@/api/models/x-competitor'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { XPostDetails } from '@/pages/x/components/competitor/posts/x-post-details'
import { XPostHeadline } from '@/pages/x/components/competitor/posts/x-post-headline'
import { XPostScenes } from '@/pages/x/components/competitor/posts/x-post-scenes'
import { X_NOT_SHOWN } from '@/pages/x/utils/format-x-number'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'

type XPostCardProps = {
  post: XPost
  limits: XLimits
}

export function XPostCard({ post, limits }: XPostCardProps) {
  return (
    <li
      tabIndex={-1}
      className="rounded-3 bg-card shadow-1 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-brand"
    >
      <div className="grid gap-2 px-3.5 py-3">
        <XPostHeadline post={post} />
        <XQuote
          text={post.text}
          language={post.language}
          translation={post.textPt}
          isTruncated={post.textTruncated}
        />
        <XPostScenes post={post} limits={limits} />
        <p>
          <XSeal kind="reading" /> <strong>Promessa:</strong> {post.promise ?? X_NOT_SHOWN}
        </p>
        <p>
          <XExternalLink href={post.url}>Abrir no X</XExternalLink>
        </p>
      </div>
      <XDetails
        focusKey={buildXPostFocusKey(post.url)}
        summary="Cenas, chamada, métricas e hipótese"
      >
        <XPostDetails post={post} />
      </XDetails>
    </li>
  )
}
