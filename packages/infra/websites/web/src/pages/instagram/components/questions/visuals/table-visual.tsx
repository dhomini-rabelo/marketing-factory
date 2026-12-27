import type { InstagramAnswerSources, InstagramTableVisual } from '@/api/models/instagram'
import { QuestionSourceLink } from '@/pages/instagram/components/questions/question-source-link'
import { findSourceLink } from '@/pages/instagram/utils/answer-sources'

type TableVisualProps = {
  visual: InstagramTableVisual
  sources: InstagramAnswerSources
}

export function TableVisual({ visual, sources }: TableVisualProps) {
  const rows = visual.rows.map((row) => ({
    ...row,
    link: row.source && findSourceLink(row.source, sources),
  }))
  const hasSourceColumn = rows.some((row) => row.link)

  return (
    <div className="overflow-x-auto rounded-3 bg-card p-3 shadow-1">
      <table aria-label={visual.title} className="w-full border-collapse text-left text-[12.5px]">
        <thead>
          <tr>
            {visual.columns.map((column) => (
              <th
                key={column.label}
                scope="col"
                style={{ width: column.width ?? undefined }}
                className="pb-1.5 pr-2 align-bottom text-[11px] font-bold uppercase text-ink-3"
              >
                {column.label}
              </th>
            ))}
            {hasSourceColumn && (
              <th scope="col" className="pb-1.5 text-[11px] font-bold uppercase text-ink-3">
                Fonte
              </th>
            )}
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-line align-top">
              {visual.columns.map((column, index) => (
                <td key={column.label} className="break-words py-1.5 pr-2">
                  {row.cells[index]}
                </td>
              ))}
              {hasSourceColumn && (
                <td className="py-1.5">
                  {row.link && <QuestionSourceLink url={row.link} label="ver fonte" />}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
