import type { InstagramComparisons } from '@/api/models/instagram'
import { ComparisonBlock } from '@/pages/instagram/components/questions/comparisons/comparison-block'
import { SubjectGap } from '@/pages/instagram/components/questions/comparisons/subject-gap'
import {
  describeAnnotation,
  describeMissingEvidence,
  NO_GAP,
} from '@/pages/instagram/utils/subject-labels'

type SubjectListProps = {
  subjects: InstagramComparisons['subjects']
}

function SubjectList({ subjects }: SubjectListProps) {
  const { gaps, closest, libraryPosts } = subjects
  const annotation = describeAnnotation(subjects)

  if (gaps.length === 0 && closest.length === 0) {
    return (
      <p className="text-[12.5px] text-ink-2">
        {NO_GAP} Nenhum assunto com procura anotada. {annotation}.
      </p>
    )
  }

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5 text-[12.5px] text-ink-2">
      {gaps.length > 0 ? (
        <ul aria-label="Assuntos com pouca oferta" className="grid min-w-0 gap-2">
          {gaps.map((gap) => (
            <SubjectGap key={gap.subject} gap={gap} libraryPosts={libraryPosts} />
          ))}
        </ul>
      ) : (
        <>
          <p>{NO_GAP}</p>
          <ul aria-label="Assuntos mais próximos" className="grid min-w-0 gap-1 break-words">
            {closest.map((gap) => (
              <li key={gap.subject}>
                <span className="font-bold text-ink">{gap.subject}</span>:{' '}
                {describeMissingEvidence(gap, subjects)}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="text-ink-3">{annotation}</p>
    </div>
  )
}

export function SubjectGaps() {
  return (
    <ComparisonBlock questionId="7.1">
      {({ subjects }) => <SubjectList subjects={subjects} />}
    </ComparisonBlock>
  )
}
