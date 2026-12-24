import type { XCompetitor } from '@/api/models/x'
import { XCtaType, type XPost } from '@/api/models/x-competitor'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { XPostInside } from '@/pages/x/components/competitor/all-posts/x-post-inside'
import { XPostLinks } from '@/pages/x/components/competitor/posts/x-post-links'
import { XPostMetrics } from '@/pages/x/components/competitor/posts/x-post-metrics'
import { X_NOT_SHOWN } from '@/pages/x/utils/format-x-number'

type XAllPostDetailsProps = {
  competitor: XCompetitor
  post: XPost
}

export function XAllPostDetails({ competitor, post }: XAllPostDetailsProps) {
  const missingCta = post.ctaType === XCtaType.NONE ? 'nenhuma' : X_NOT_SHOWN

  return (
    <>
      <XQuote
        text={post.text}
        language={post.language}
        translation={post.textPt}
        isTruncated={post.textTruncated}
      />
      <p>
        <strong>Chamada:</strong> {post.cta ?? missingCta}
      </p>
      <XPostLinks links={post.links} />
      <p>Concorrentes citados: {post.mentionedCompetitors.join(', ') || 'nenhum'}</p>
      <XPostMetrics post={post} />
      <XPostInside competitor={competitor} post={post} />
      <p>
        <XExternalLink href={post.url}>Abrir no X</XExternalLink>
      </p>
    </>
  )
}
