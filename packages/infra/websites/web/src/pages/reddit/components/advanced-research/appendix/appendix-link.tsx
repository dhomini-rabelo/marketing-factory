import type { ComponentProps, MouseEvent } from 'react'
import { useDocumentLinkContext } from '@/pages/reddit/components/blocks/contexts/document-link-context'
import { useAppendixContext } from '@/pages/reddit/contexts/appendix-context'
import { resolveResearchLink } from '@/pages/reddit/utils/resolve-research-link'

const LINK_CLASS = 'text-brand underline'

export function AppendixLink({ href, children }: ComponentProps<'a'>) {
  const openDocument = useDocumentLinkContext()
  const appendices = useAppendixContext()
  const link = resolveResearchLink(href ?? '', appendices.state.knownSlugs)

  if (!link) return <span>{children}</span>

  if (link.kind === 'external') {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
        {children}
      </a>
    )
  }

  function handleClick(event: MouseEvent) {
    event.preventDefault()
    if (link?.kind === 'document') openDocument(link.slug)
  }

  return (
    <a href={`#${link.slug}`} onClick={handleClick} className={LINK_CLASS}>
      {children}
    </a>
  )
}
