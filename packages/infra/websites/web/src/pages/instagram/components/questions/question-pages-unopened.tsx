import { useCollectionExternalPages } from '@/pages/instagram/hooks/use-collection-external-pages'
import { describeUnopenedPages } from '@/pages/instagram/utils/external-page-labels'
import { selectUnopenedPages } from '@/pages/instagram/utils/external-pages'

export function QuestionPagesUnopened() {
  const { state } = useCollectionExternalPages()
  const pages = selectUnopenedPages(state.data?.pages ?? [])

  if (pages.length === 0) return null

  return (
    <details className="min-w-0 text-[12.5px] text-ink-2">
      <summary className="cursor-pointer">{describeUnopenedPages(pages.length)}</summary>
      <ul className="grid gap-0.5 pt-1.5">
        {pages.map((page) => (
          <li key={page.url} className="break-all">
            {page.publisher ?? 'publicador não informado'} ·{' '}
            <a
              href={page.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand"
            >
              {page.url} ↗
            </a>
          </li>
        ))}
      </ul>
    </details>
  )
}
