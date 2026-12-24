import type { XPost } from '@/api/models/x-competitor'
import { XCtaType, XPostFormat } from '@/api/models/x-competitor'
import { XSeal } from '@/pages/x/components/common/x-seal'
import { XPostLinks } from '@/pages/x/components/competitor/posts/x-post-links'
import { XPostMetrics } from '@/pages/x/components/competitor/posts/x-post-metrics'
import { XPostVideoDetails } from '@/pages/x/components/competitor/posts/x-post-video-details'
import { X_NOT_SHOWN } from '@/pages/x/utils/format-x-number'

type XPostDetailsProps = {
  post: XPost
}

export function XPostDetails({ post }: XPostDetailsProps) {
  const missingCta = post.ctaType === XCtaType.NONE ? 'nenhuma' : X_NOT_SHOWN

  return (
    <>
      {post.video && <XPostVideoDetails video={post.video} />}
      {!post.video && post.format !== XPostFormat.VIDEO && <p>Cenas: não se aplica</p>}
      <p>
        <strong>Texto na imagem:</strong> {post.imageText ?? X_NOT_SHOWN}
      </p>
      <p>
        <strong>Chamada:</strong> {post.cta ?? missingCta}
      </p>
      <XPostLinks links={post.links} />
      <p>Respostas lidas: {post.repliesRead}</p>
      <XPostMetrics post={post} />
      <div className="grid gap-1">
        <p>
          <XSeal kind="hypothesis" />
        </p>
        <p>{post.whyItWorked ?? X_NOT_SHOWN}</p>
      </div>
    </>
  )
}
