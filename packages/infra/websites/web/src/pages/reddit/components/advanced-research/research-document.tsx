import { ChapterNav } from '@/layout/components/research/chapter-nav'
import { useScrollToHash } from '@/layout/hooks/use-scroll-to-hash'
import { AppendixProvider } from '@/pages/reddit/components/advanced-research/appendix/appendix-provider'
import { AppendixSection } from '@/pages/reddit/components/advanced-research/appendix/appendix-section'
import { CoverageSection } from '@/pages/reddit/components/advanced-research/coverage-section'
import { ResearchHeader } from '@/pages/reddit/components/advanced-research/research-header'
import { PartSection } from '@/pages/reddit/components/advanced-research/part-section'
import { UnansweredLink } from '@/pages/reddit/components/advanced-research/unanswered-link'
import type { ResearchPage } from '@/pages/reddit/utils/build-research-page'
import type { ResearchIndex } from '@/pages/reddit/utils/reddit-research-documents'

type ResearchDocumentProps = {
  projectId: string
  index: ResearchIndex
  page: ResearchPage
}

export function ResearchDocument({ projectId, index, page }: ResearchDocumentProps) {
  useScrollToHash()

  return (
    <AppendixProvider sections={page.sections} knownSlugs={index.knownSlugs}>
      <div className="grid grid-cols-1 gap-5">
        <ResearchHeader page={page} />
        <ChapterNav isLinked gutter="wide" chapters={page.navItems.map((item) => ({ anchor: item.id, label: item.name }))}>
          <UnansweredLink openCount={page.coverage.total} />
        </ChapterNav>
        <div className="grid grid-cols-1 gap-8 [&>section:last-child]:min-h-[calc(100vh-150px)]">
          {page.sections.map((section) => (
            <PartSection key={section.id} section={section} />
          ))}
          <CoverageSection coverage={page.coverage} />
          {index.appendices.length > 0 && <AppendixSection projectId={projectId} appendices={index.appendices} />}
        </div>
      </div>
    </AppendixProvider>
  )
}
