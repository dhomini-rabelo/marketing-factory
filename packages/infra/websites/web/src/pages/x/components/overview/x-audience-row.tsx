import { XAudienceCell } from '@/pages/x/components/overview/x-audience-cell'
import {
  X_AUDIENCE_CELL_CLASS_NAME,
  X_AUDIENCE_TOPIC_CLASS_NAME,
} from '@/pages/x/components/overview/x-audience-class-names'
import type { XAudienceRowData, XReadAudienceColumn } from '@/pages/x/utils/x-audience'

type XAudienceRowProps = {
  row: XAudienceRowData
  columns: XReadAudienceColumn[]
  maximum: number
}

export function XAudienceRow({ row, columns, maximum }: XAudienceRowProps) {
  return (
    <tr className="border-t border-line">
      <th scope="row" className={X_AUDIENCE_TOPIC_CLASS_NAME}>
        {row.topic}
      </th>
      {columns.map(({ name, replies }) => (
        <td key={name} className={X_AUDIENCE_CELL_CLASS_NAME}>
          <XAudienceCell
            topic={row.topic}
            competitorName={name}
            replies={replies}
            maximum={maximum}
          />
        </td>
      ))}
      <td className={X_AUDIENCE_CELL_CLASS_NAME}>
        <span className="block text-center text-[13px] font-bold">{row.total}</span>
      </td>
    </tr>
  )
}
