import {
  SECTION_CLASS,
  SECTION_HEADER_CLASS,
  SECTION_TITLE_CLASS,
} from '@/pages/reddit/components/advanced-research/section-class-names'
import { GroupBlock } from '@/pages/reddit/components/blocks/group-block'
import { RichTextContent } from '@/pages/reddit/components/blocks/text/rich-text-content'
import type { ResearchSection } from '@/pages/reddit/utils/build-research-page'

type PartSectionProps = {
  section: ResearchSection
}

export function PartSection({ section }: PartSectionProps) {
  const titleId = `${section.id}-titulo`

  return (
    <section id={section.id} aria-labelledby={titleId} className={SECTION_CLASS}>
      <header className={SECTION_HEADER_CLASS}>
        <h2 id={titleId} className={SECTION_TITLE_CLASS}>
          {section.number === null ? (
            'Síntese do mercado'
          ) : (
            <>
              <span className="mr-2 text-sm text-brand">parte {section.number}</span>{' '}
              <RichTextContent content={section.view.title} />
            </>
          )}
        </h2>
        {section.view.lead.length > 0 && (
          <p className="text-[12.5px] text-ink-3">
            <RichTextContent content={section.view.lead} />
          </p>
        )}
      </header>
      {section.view.groups.map((group, index) => (
        <GroupBlock key={index} group={group} openQuestionsHref={`#aberto-${section.id}`} />
      ))}
    </section>
  )
}
