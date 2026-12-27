import { useId } from 'react'
import { cn } from '@/layout/utils/styles'
import type { XRepresentative, XRepresentativePost, XSignal } from '@/api/models/x-competitor'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XMetricList } from '@/pages/x/components/common/x-metric-list'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { XSignalCard } from '@/pages/x/components/common/x-signal-card'
import { XPersonPostDetail } from '@/pages/x/components/competitor/people/x-person-post-detail'
import { X_TABLE_CELL_LABEL_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { useXFocusTarget } from '@/pages/x/hooks/use-x-focus-target'
import { useXPersonProof } from '@/pages/x/hooks/use-x-person-proof'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { formatXCount } from '@/pages/x/utils/format-x-number'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { X_FORMAT_LABELS } from '@/pages/x/utils/x-labels'
import { getXInteractions } from '@/pages/x/utils/x-people'

export const X_PERSON_POST_COLUMNS = [
  'Quem',
  'Post',
  'Data',
  'Formato',
  'Visualizações',
  'Interações',
  'Abrir',
]

type XPersonPostProps = {
  person: XRepresentative
  post: XRepresentativePost
  signals: XSignal[]
}

export function XPersonPost({ person, post, signals }: XPersonPostProps) {
  const { ref } = useXFocusTarget<HTMLTableRowElement>(buildXPostFocusKey(post.url))
  const detailId = useId()
  const {
    state: { isOpen },
    actions: { toggleProof },
  } = useXPersonProof([post])
  const answers = signals.filter(
    (signal) => signal.itemUrl === post.url || signal.sourceUrl === post.url,
  )

  return (
    <>
      <tr
        ref={ref}
        data-capped-post
        tabIndex={-1}
        className="border-t border-line align-top max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-3 max-sm:gap-y-1 max-sm:py-2 max-sm:[overflow-wrap:anywhere]"
      >
        <td className="py-2 pr-2 font-bold max-sm:col-span-2 max-sm:p-0">{person.name}</td>
        <td className="max-w-[320px] py-2 pr-2 max-sm:col-span-2 max-sm:max-w-none max-sm:p-0">
          <XQuote text={post.text} language={post.language} isTruncated={post.textTruncated} />
        </td>
        <td className="py-2 pr-2 max-sm:p-0">
          <CellLabel position={2} />
          {formatXDate(post.publishedAt)}
        </td>
        <td className="py-2 pr-2 max-sm:p-0">
          <CellLabel position={3} />
          {X_FORMAT_LABELS[post.format]}
        </td>
        <td className="py-2 pr-2 max-sm:p-0">
          <CellLabel position={4} />
          {formatXCount(post.metrics.views, post.metricsApproximate)}
        </td>
        <td className="py-2 pr-2 max-sm:p-0">
          <CellLabel position={5} />
          {formatXCount(getXInteractions(post), post.metricsApproximate)}
        </td>
        <td className="py-2 text-right max-sm:col-span-2 max-sm:p-0 max-sm:text-left">
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={detailId}
            aria-label={`Detalhes do post de ${person.name}`}
            onClick={toggleProof}
            className="whitespace-nowrap font-bold text-brand"
          >
            detalhes
            <span aria-hidden className="ml-1">
              {isOpen ? '▾' : '▸'}
            </span>
          </button>
        </td>
      </tr>
      <tr id={detailId} hidden={!isOpen} className={cn(isOpen && 'max-sm:block')}>
        <td
          colSpan={X_PERSON_POST_COLUMNS.length}
          className="border-l-[3px] border-brand bg-code-bg pb-3 pt-1 max-sm:block"
        >
          <div className="sticky left-0 grid w-[calc(100cqw-3px)] gap-2 px-3 [overflow-wrap:anywhere]">
            <XPersonPostDetail post={post} />
            <XMetricList metrics={post.metrics} isApproximate={post.metricsApproximate} />
            {answers.length > 0 && (
              <ul aria-label="Respostas guardadas" className="grid gap-2">
                {answers.map((signal) => (
                  <XSignalCard key={signal.id} signal={signal} owner={person.name} />
                ))}
              </ul>
            )}
            {answers.length === 0 && <p>Nenhuma resposta guardada deste post</p>}
            <p className="text-xs">
              <XExternalLink href={post.url}>Abrir no X</XExternalLink>
            </p>
          </div>
        </td>
      </tr>
    </>
  )
}

function CellLabel({ position }: { position: number }) {
  return (
    <span className={cn(X_TABLE_CELL_LABEL_CLASS_NAME, 'sm:hidden')}>
      {X_PERSON_POST_COLUMNS[position]}:{' '}
    </span>
  )
}
