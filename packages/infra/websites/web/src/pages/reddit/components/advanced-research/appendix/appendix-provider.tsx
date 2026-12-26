import type { ReactNode } from 'react'
import { DocumentLinkContext } from '@/pages/reddit/components/blocks/contexts/document-link-context'
import { AppendixContext } from '@/pages/reddit/contexts/appendix-context'
import { useOpenAppendices } from '@/pages/reddit/hooks/use-open-appendices'
import type { ResearchSection } from '@/pages/reddit/utils/build-research-page'

type AppendixProviderProps = {
  sections: ResearchSection[]
  knownSlugs: ReadonlySet<string>
  children: ReactNode
}

export function AppendixProvider({ sections, knownSlugs, children }: AppendixProviderProps) {
  const appendices = useOpenAppendices({ sections, knownSlugs })

  return (
    <DocumentLinkContext value={appendices.actions.openDocument}>
      <AppendixContext value={appendices}>{children}</AppendixContext>
    </DocumentLinkContext>
  )
}
