import type { DocumentSummary } from '@/api/models/document'
import { AppendixItem } from '@/pages/reddit/components/advanced-research/appendix/appendix-item'
import {
  SECTION_CLASS,
  SECTION_HEADER_CLASS,
  SECTION_TITLE_CLASS,
} from '@/pages/reddit/components/advanced-research/section-class-names'

type AppendixSectionProps = {
  projectId: string
  appendices: DocumentSummary[]
}

export function AppendixSection({ projectId, appendices }: AppendixSectionProps) {
  return (
    <section id="apendices" aria-labelledby="apendices-titulo" className={SECTION_CLASS}>
      <header className={SECTION_HEADER_CLASS}>
        <h2 id="apendices-titulo" className={SECTION_TITLE_CLASS}>
          Apêndices
        </h2>
      </header>
      {appendices.map((appendix) => (
        <AppendixItem key={appendix.slug} projectId={projectId} appendix={appendix} />
      ))}
    </section>
  )
}
