import type { MouseEvent, ReactNode } from 'react'
import { useDocumentLinkContext } from '@/pages/reddit/components/blocks/contexts/document-link-context'
import type { ResearchLink } from '@/pages/reddit/utils/research-view'

type ResearchAnchorProps = {
  link: ResearchLink
  children: ReactNode
}

const ANCHOR_CLASS = 'font-semibold text-brand wrap-anywhere hover:underline'

export function ResearchAnchor({ link, children }: ResearchAnchorProps) {
  const openDocument = useDocumentLinkContext()

  if (link.kind === 'external') {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={ANCHOR_CLASS}>
        {children}
      </a>
    )
  }

  const { slug } = link

  function handleOpenDocument(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault()
    openDocument(slug)
  }

  return (
    <a href={`#${slug}`} onClick={handleOpenDocument} className={ANCHOR_CLASS}>
      {children}
    </a>
  )
}
