import type { InstagramLanguageSummary } from '@/api/models/instagram'
import { ComparisonBlock } from '@/pages/instagram/components/questions/comparisons/comparison-block'
import { QuestionSourceLink } from '@/pages/instagram/components/questions/question-source-link'
import {
  describeLanguageCount,
  describeLanguageOption,
  describeMissingKinds,
  describeReadPosts,
  describeUnannotatedVideos,
  LANGUAGE_KIND_LABELS,
} from '@/pages/instagram/utils/language-rows'
import { LANGUAGE_LABELS } from '@/pages/instagram/utils/post-labels'

const COLUMNS = ['Característica', 'Opção', 'Quantos', 'Exemplo']

type LanguageSummaryProps = {
  summary: InstagramLanguageSummary
}

function LanguageSummary({ summary }: LanguageSummaryProps) {
  const { language, rows, watchedVideos } = summary
  const hasAnnotatedVideo = rows.some(({ kind }) => kind !== 'format')
  const missingKinds = hasAnnotatedVideo ? describeMissingKinds(summary) : null

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5 text-[12.5px] text-ink-2">
      <p className="font-bold text-ink">{describeReadPosts(summary)}</p>
      {!hasAnnotatedVideo && <p>{describeUnannotatedVideos(watchedVideos)}</p>}
      {missingKinds && <p>{missingKinds}</p>}
      {rows.length > 0 && (
        <div className="overflow-x-auto rounded-3 bg-card p-3 shadow-1">
          <table
            aria-label={`Posts em ${LANGUAGE_LABELS[language]}`}
            className="w-full border-collapse text-left"
          >
            <thead>
              <tr>
                {COLUMNS.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className="pb-1.5 pr-2 align-bottom text-[11px] font-bold uppercase text-ink-3"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {rows.map((row) => (
                <tr key={`${row.kind}-${row.option}`} className="border-t border-line align-top">
                  <td className="break-words py-1.5 pr-2">{LANGUAGE_KIND_LABELS[row.kind]}</td>
                  <td className="break-words py-1.5 pr-2">{describeLanguageOption(row)}</td>
                  <td className="break-words py-1.5 pr-2">{describeLanguageCount(row, summary)}</td>
                  <td className="py-1.5">
                    <QuestionSourceLink url={row.example.link} label="ver post" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export function LanguageComparison() {
  return (
    <ComparisonBlock questionId="5.5">
      {({ languages }) =>
        languages.map((summary) => <LanguageSummary key={summary.language} summary={summary} />)
      }
    </ComparisonBlock>
  )
}
