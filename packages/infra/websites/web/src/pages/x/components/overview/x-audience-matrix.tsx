import { XAudienceNotCollected } from '@/pages/x/components/overview/x-audience-not-collected'
import {
  X_AUDIENCE_CELL_CLASS_NAME,
  X_AUDIENCE_TOPIC_CLASS_NAME,
} from '@/pages/x/components/overview/x-audience-class-names'
import { XAudienceRow } from '@/pages/x/components/overview/x-audience-row'
import {
  findXAudienceMaximum,
  type XAudienceColumn,
  type XAudienceRowData,
} from '@/pages/x/utils/x-audience'

type XAudienceMatrixProps = {
  rows: XAudienceRowData[]
  columns: XAudienceColumn[]
}

export function XAudienceMatrix({ rows, columns }: XAudienceMatrixProps) {
  const maximum = findXAudienceMaximum(rows, columns)
  const replyCount = columns.reduce((total, column) => total + (column.replies?.length ?? 0), 0)

  return (
    <div className="min-w-0 overflow-x-auto rounded-3 bg-card shadow-1">
      <table className="w-full border-collapse">
        <thead>
          <tr className="text-xs text-ink-3">
            <th scope="col" className="sticky left-0 bg-card px-2 py-2 text-left">
              Assunto
            </th>
            {columns.map((column) => (
              <th key={column.name} scope="col" className={X_AUDIENCE_CELL_CLASS_NAME}>
                {column.name}
              </th>
            ))}
            <th scope="col" className={X_AUDIENCE_CELL_CLASS_NAME}>
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <XAudienceRow key={row.topic} row={row} columns={columns} maximum={maximum} />
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-line text-center text-[13px] font-bold">
            <th scope="row" className={X_AUDIENCE_TOPIC_CLASS_NAME}>
              Total
            </th>
            {columns.map((column) => (
              <td key={column.name} className={X_AUDIENCE_CELL_CLASS_NAME}>
                {column.replies?.length ?? <XAudienceNotCollected />}
              </td>
            ))}
            <td className={X_AUDIENCE_CELL_CLASS_NAME}>{replyCount}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
