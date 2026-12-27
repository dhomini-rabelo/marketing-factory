import { cn } from '@/layout/utils/styles'
import { X_TABLE_HEAD_CELL_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { XTableCard } from '@/pages/x/components/common/x-table-card'
import {
  X_AUDIENCE_CELL_CLASS_NAME,
  X_AUDIENCE_TOPIC_CLASS_NAME,
} from '@/pages/x/components/overview/x-audience-class-names'
import { XAudienceRow } from '@/pages/x/components/overview/x-audience-row'
import {
  findXAudienceMaximum,
  isXReadAudienceColumn,
  type XAudienceColumn,
  type XAudienceRowData,
} from '@/pages/x/utils/x-audience'

type XAudienceMatrixProps = {
  rows: XAudienceRowData[]
  columns: XAudienceColumn[]
}

export function XAudienceMatrix({ rows, columns }: XAudienceMatrixProps) {
  const readColumns = columns.filter(isXReadAudienceColumn)
  const missingNames = columns.filter((column) => !isXReadAudienceColumn(column)).map(({ name }) => name)
  const maximum = findXAudienceMaximum(rows, columns)
  const replyCount = readColumns.reduce((total, column) => total + column.replies.length, 0)

  return (
    <XTableCard>
      <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th scope="col" className={cn(X_TABLE_HEAD_CELL_CLASS_NAME, 'sticky left-0 bg-card text-left')}>
              Assunto
            </th>
            {readColumns.map((column) => (
              <th key={column.name} scope="col" className={cn(X_TABLE_HEAD_CELL_CLASS_NAME, X_AUDIENCE_CELL_CLASS_NAME)}>
                {column.name}
              </th>
            ))}
            <th scope="col" className={cn(X_TABLE_HEAD_CELL_CLASS_NAME, X_AUDIENCE_CELL_CLASS_NAME)}>
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <XAudienceRow key={row.topic} row={row} columns={readColumns} maximum={maximum} />
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-line text-center text-[13px] font-bold">
            <th scope="row" className={X_AUDIENCE_TOPIC_CLASS_NAME}>
              Total
            </th>
            {readColumns.map((column) => (
              <td key={column.name} className={X_AUDIENCE_CELL_CLASS_NAME}>
                {column.replies.length}
              </td>
            ))}
            <td className={X_AUDIENCE_CELL_CLASS_NAME}>{replyCount}</td>
          </tr>
        </tfoot>
      </table>
      </div>
      {missingNames.length > 0 && (
        <p className="text-[12px] text-ink-3">Faltam: {missingNames.join(', ')}.</p>
      )}
    </XTableCard>
  )
}
