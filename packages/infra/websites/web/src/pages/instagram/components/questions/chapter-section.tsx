import { CentralQuestion } from '@/pages/instagram/components/questions/central-question'
import { SupportQuestion } from '@/pages/instagram/components/questions/support-question'
import { Section } from '@/pages/instagram/components/section'
import { SectionPart } from '@/pages/instagram/components/section-part'
import type { ResearchChapter } from '@/pages/instagram/utils/research-questions'

type ChapterSectionProps = {
  chapter: ResearchChapter
}

export function ChapterSection({ chapter }: ChapterSectionProps) {
  const central = chapter.questions.filter((question) => question.isCentral)
  const support = chapter.questions.filter((question) => !question.isCentral)

  return (
    <Section id={chapter.id} title={chapter.label}>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3">
        {central.map((question) => (
          <CentralQuestion key={question.id} question={question} />
        ))}
      </ul>
      {support.length > 0 && (
        <SectionPart title="Perguntas de apoio">
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
            {support.map((question) => (
              <SupportQuestion key={question.id} question={question} />
            ))}
          </ul>
        </SectionPart>
      )}
    </Section>
  )
}
