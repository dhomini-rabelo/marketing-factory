import type { XStageStatus } from '@/api/models/x'
import type { XCategoryPost } from '@/api/models/x-round-document'
import { cn } from '@/layout/utils/styles'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XMetricList } from '@/pages/x/components/common/x-metric-list'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { XQuote } from '@/pages/x/components/common/x-quote'
import {
  X_TABLE_CELL_LABEL_CLASS_NAME,
  X_TABLE_CLASS_NAME,
  X_TABLE_HEADER_CLASS_NAME,
} from '@/pages/x/components/competitor/x-table-class-names'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { formatXCount } from '@/pages/x/utils/format-x-number'
import { rankXCategoryPosts } from '@/pages/x/utils/x-category'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { X_FORMAT_LABELS, X_OPENING_LABELS } from '@/pages/x/utils/x-labels'

type XCategoryPostsProps = {
  posts: XCategoryPost[]
  stage: XStageStatus
}

const COLUMNS_CLASS_NAME = 'gap-x-3 gap-y-1 items-start sm:grid-cols-[2fr_1fr_1fr_5rem_5rem]'

function XCell({ label, children }: { label: string; children: string }) {
  return (
    <span>
      <span className={X_TABLE_CELL_LABEL_CLASS_NAME}>{label}: </span>
      {children}
    </span>
  )
}

function XCategoryPostRow({ post }: { post: XCategoryPost }) {
  return (
    <XDetails
      focusKey={buildXPostFocusKey(post.url)}
      summary={
        <span
          className={cn(
            'inline-grid w-[calc(100%-1.5rem)] align-top [overflow-wrap:anywhere]',
            COLUMNS_CLASS_NAME,
          )}
        >
          <span>
            <span className={X_TABLE_CELL_LABEL_CLASS_NAME}>Post: </span>
            <span className="font-semibold">{post.theme ?? 'sem assunto anotado'}</span>
          </span>
          <XCell label="Abertura">
            {post.opening ? X_OPENING_LABELS[post.opening] : 'não anotada'}
          </XCell>
          <XCell label="Formato">{post.format ? X_FORMAT_LABELS[post.format] : 'não anotado'}</XCell>
          <XCell label="Curtidas">
            {formatXCount(post.metrics.likes, post.metricsApproximate)}
          </XCell>
          <XCell label="Respostas">
            {formatXCount(post.metrics.replies, post.metricsApproximate)}
          </XCell>
        </span>
      }
    >
      <XQuote
        text={post.text}
        language={post.language}
        translation={post.textPt}
        isTruncated={post.textTruncated === true}
      />
      <XMetricList metrics={post.metrics} isApproximate={post.metricsApproximate} />
      <p className="text-xs text-ink-2">
        {formatXDate(post.publishedAt)} ·{' '}
        <XExternalLink href={post.url}>Abrir no X</XExternalLink>
      </p>
    </XDetails>
  )
}

export function XCategoryPosts({ posts, stage }: XCategoryPostsProps) {
  return (
    <XPartState what="posts sobre o problema" stage={stage} hasData={posts.length > 0}>
      <div className={X_TABLE_CLASS_NAME}>
        <div
          aria-hidden
          className={cn(X_TABLE_HEADER_CLASS_NAME, 'pr-6 pl-7', COLUMNS_CLASS_NAME)}
        >
          <span>Assunto do post</span>
          <span>Abertura</span>
          <span>Formato</span>
          <span>Curtidas</span>
          <span>Respostas</span>
        </div>
        <div>
          {rankXCategoryPosts(posts).map((post) => (
            <XCategoryPostRow key={post.url} post={post} />
          ))}
        </div>
      </div>
    </XPartState>
  )
}
