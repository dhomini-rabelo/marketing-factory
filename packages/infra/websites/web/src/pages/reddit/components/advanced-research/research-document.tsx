import { AppendixProvider } from '@/pages/reddit/components/advanced-research/appendix/appendix-provider'
import { AppendixSection } from '@/pages/reddit/components/advanced-research/appendix/appendix-section'
import { CoverageSection } from '@/pages/reddit/components/advanced-research/coverage-section'
import { ResearchHeader } from '@/pages/reddit/components/advanced-research/research-header'
import { ResearchNav } from '@/pages/reddit/components/advanced-research/research-nav'
import { PartSection } from '@/pages/reddit/components/advanced-research/part-section'
import type { ResearchPage } from '@/pages/reddit/utils/build-research-page'
import type { ResearchIndex } from '@/pages/reddit/utils/reddit-research-documents'

type ResearchDocumentProps = {
  projectId: string
  index: ResearchIndex
  page: ResearchPage
}

export function ResearchDocument({ projectId, index, page }: ResearchDocumentProps) {
  return (
    <AppendixProvider sections={page.sections} knownSlugs={index.knownSlugs}>
      <div className="grid grid-cols-1 gap-5">
        <ResearchHeader page={page} />
        <ResearchNav items={page.navItems} openCount={page.coverage.total} />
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
