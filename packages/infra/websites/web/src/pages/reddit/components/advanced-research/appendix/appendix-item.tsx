import { useEffect } from 'react'
import type { DocumentSummary } from '@/api/models/document'
import { useDocumentData } from '@/layout/hooks/api/use-document-data'
import { scrollToSection } from '@/layout/utils/scroll-to-section'
import { AppendixBody } from '@/pages/reddit/components/advanced-research/appendix/appendix-body'
import { CARD_CLASS } from '@/pages/reddit/components/blocks/card-class-names'
import { useAppendixContext } from '@/pages/reddit/contexts/appendix-context'
import { cn } from '@/layout/utils/styles'

type AppendixItemProps = {
  projectId: string
  appendix: DocumentSummary
}

export function AppendixItem({ projectId, appendix }: AppendixItemProps) {
  const appendices = useAppendixContext()
  const isOpen = appendices.state.openSlugs.has(appendix.slug)
  const isTarget = appendices.state.targetSlug === appendix.slug
  const documentRequest = useDocumentData({ projectId, slug: appendix.slug, enabled: isOpen })
  const isSettled = documentRequest.state.data !== undefined || documentRequest.state.isError
  const { clearTarget, toggle } = appendices.actions

  useEffect(() => {
    if (!isTarget) return

    scrollToSection(appendix.slug)
    if (isSettled) clearTarget()
  }, [isTarget, isSettled, appendix.slug, clearTarget])

  return (
    <div id={appendix.slug} className={cn(CARD_CLASS, 'scroll-mt-16 max-xl:scroll-mt-24')}>
      <h3 className="text-sm font-bold">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => toggle(appendix.slug)}
          className="flex w-full cursor-pointer items-center gap-2 text-left"
        >
          <span aria-hidden="true" className="shrink-0 text-brand">
            {isOpen ? '▾' : '▸'}
          </span>
          {appendix.description || appendix.title}
        </button>
      </h3>
      {isOpen && <AppendixBody request={documentRequest} />}
    </div>
  )
}
