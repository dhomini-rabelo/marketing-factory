import { ChapterNav } from '@/layout/components/research/chapter-nav'
import { CollectionPicker } from '@/pages/instagram/components/collection-header/collection-picker'
import { useResearchSections } from '@/pages/instagram/hooks/use-research-sections'

export function ResearchShortcuts() {
  const sections = useResearchSections()

  return (
    <ChapterNav gutter="wide" chapters={sections.map(({ id, label }) => ({ anchor: id, label }))}>
      <CollectionPicker />
    </ChapterNav>
  )
}
