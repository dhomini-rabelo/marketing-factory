import type { InstagramBrandSheet } from '@/api/models/instagram'
import { BrandFollowers } from '@/pages/instagram-brand/components/brand-followers'
import { COMMENT_KIND_LABELS } from '@/pages/instagram/utils/comment-labels'
import { describeOpening, describeUnreadComments } from '@/pages/instagram-brand/utils/brand-sheet-labels'

const TERM_CLASS_NAME = 'text-[11px] font-bold uppercase text-ink-3'

export function BrandSummary({ sheet }: { sheet: InstagramBrandSheet }) {
  const { accounts, comments } = sheet

  return (
    <>
      <dl className="grid grid-cols-3 gap-3 rounded-3 bg-card p-4 text-[13.5px] shadow-1 max-md:grid-cols-1">
        <BrandFollowers followers={sheet.followers} />
        <div className="grid content-start gap-0.5">
          <dt className={TERM_CLASS_NAME}>Abertura mais usada</dt>
          <dd>{describeOpening(sheet.opening)}</dd>
        </div>
        <div className="grid content-start gap-0.5">
          <dt className={TERM_CLASS_NAME}>Tipos de comentário</dt>
          {comments.kinds === null ? (
            <dd>{describeUnreadComments(comments.read)}</dd>
          ) : (
            comments.kinds.map(({ kind, count }) => (
              <dd key={kind}>
                {COMMENT_KIND_LABELS[kind]}: <b>{count}</b> de {comments.read}
              </dd>
            ))
          )}
        </div>
      </dl>
      <p className="flex flex-wrap gap-x-3 gap-y-1 text-[12.5px] text-ink-3">
        {accounts.length === 0 && <span>Nenhuma conta desta marca foi gravada nesta coleta.</span>}
        {accounts.map((account) => (
          <a
            key={account}
            href={`https://www.instagram.com/${account}/`}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-brand"
          >
            @{account}
          </a>
        ))}
      </p>
    </>
  )
}
