import { CollectionMeasures } from '@/pages/instagram/components/collection-header/collection-measures'
import { PostLibrary } from '@/pages/instagram/components/post-library/post-library'
import { Questions } from '@/pages/instagram/components/questions/questions'
import { ResearchShortcuts } from '@/pages/instagram/components/research/research-shortcuts'
import { SummaryFindings } from '@/pages/instagram/components/summary/summary-findings'
import { SummarySection } from '@/pages/instagram/components/summary/summary-section'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'
import { useScrollToHash } from '@/pages/instagram/hooks/use-scroll-to-hash'
import { LIBRARY_SECTION } from '@/pages/instagram/utils/research-sections'

export function ResearchContent() {
  const { state } = useInstagramCollectionId()
  useScrollToHash()

  return (
    <div
      data-collection={state.collectionId}
      className="flex flex-col gap-8"
    >
      <ResearchShortcuts />
      <CollectionMeasures />
      <SummaryFindings />
      <SummarySection />
      <div id={LIBRARY_SECTION.id} tabIndex={-1} className="scroll-mt-16 max-xl:scroll-mt-24">
        <PostLibrary collectionId={state.collectionId} />
      </div>
      <Questions />
    </div>
  )
}
