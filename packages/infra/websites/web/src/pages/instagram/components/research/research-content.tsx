import { CollectionHeader } from '@/pages/instagram/components/collection-header/collection-header'
import { CollectionSteps } from '@/pages/instagram/components/collection-steps/collection-steps'
import { PostLibrary } from '@/pages/instagram/components/post-library/post-library'
import { Questions } from '@/pages/instagram/components/questions/questions'
import { ResearchShortcuts } from '@/pages/instagram/components/research/research-shortcuts'
import { Section } from '@/pages/instagram/components/section'
import { SummaryFindings } from '@/pages/instagram/components/summary/summary-findings'
import { SummarySection } from '@/pages/instagram/components/summary/summary-section'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'
import { useScrollToHash } from '@/pages/instagram/hooks/use-scroll-to-hash'
import { LIBRARY_SECTION, STEPS_SECTION } from '@/pages/instagram/utils/research-sections'

export function ResearchContent() {
  const { state } = useInstagramCollectionId()
  useScrollToHash()

  return (
    <div
      data-collection={state.collectionId}
      className="flex flex-col gap-8"
    >
      <CollectionHeader />
      <ResearchShortcuts />
      <SummaryFindings />
      <Section
        id={STEPS_SECTION.id}
        title="Etapas da coleta"
        note="copie o prompt 1 e cole no Grok; depois copie o 2 e cole no Claude Code"
      >
        <CollectionSteps />
      </Section>
      <div id={LIBRARY_SECTION.id} tabIndex={-1} className="scroll-mt-16">
        <PostLibrary collectionId={state.collectionId} />
      </div>
      <SummarySection />
      <Questions />
    </div>
  )
}
