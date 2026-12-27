import { CollectionHeader } from '@/pages/instagram/components/collection-header/collection-header'
import { CollectionSteps } from '@/pages/instagram/components/collection-steps/collection-steps'
import { PostLibrary } from '@/pages/instagram/components/post-library/post-library'
import { Questions } from '@/pages/instagram/components/questions/questions'
import { Section } from '@/pages/instagram/components/section'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'

export function ResearchContent() {
  const { state } = useInstagramCollectionId()

  return (
    <div
      data-collection={state.collectionId}
      className="grid grid-cols-[minmax(0,1fr)] content-start gap-8"
    >
      <CollectionHeader />
      <Section
        title="Etapas da coleta"
        note="copie o prompt 1 e cole no Grok; depois copie o 2 e cole no Claude Code"
      >
        <CollectionSteps />
      </Section>
      <PostLibrary collectionId={state.collectionId} />
      <Questions />
    </div>
  )
}
