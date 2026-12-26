import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { useDocumentData } from '@/layout/hooks/api/use-document-data'
import { APPENDIX_COMPONENTS } from '@/pages/reddit/components/advanced-research/appendix/appendix-components'
import { stripFirstHeading } from '@/pages/reddit/utils/strip-first-heading'

type AppendixBodyProps = {
  request: ReturnType<typeof useDocumentData>
}

export function AppendixBody({ request }: AppendixBodyProps) {
  const { data, isError } = request.state

  if (isError && !data) {
    return (
      <p role="alert" className="mt-3 flex flex-wrap gap-3 text-sm">
        Não foi possível carregar este apêndice.
        <button type="button" onClick={() => void request.actions.refetch()} className="font-semibold text-brand">
          Tentar de novo
        </button>
      </p>
    )
  }

  if (!data) {
    return (
      <p role="status" className="mt-3 text-sm text-ink-3">
        Carregando o apêndice...
      </p>
    )
  }

  return (
    <div className="mt-2 min-w-0 border-t border-line text-sm leading-[1.6] break-words">
      <ReactMarkdown skipHtml remarkPlugins={[remarkGfm]} components={APPENDIX_COMPONENTS}>
        {stripFirstHeading(data.body)}
      </ReactMarkdown>
    </div>
  )
}
