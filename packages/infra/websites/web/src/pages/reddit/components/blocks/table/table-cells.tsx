import { RichTextContent } from '@/pages/reddit/components/blocks/text/rich-text-content'
import type { RichText } from '@/pages/reddit/utils/research-view'

type TableCellsProps = {
  cells: RichText[]
}

export function TableCells({ cells }: TableCellsProps) {
  return cells.map((cell, index) => (
    <td key={index} className="border-t border-line py-2 pr-2 align-top wrap-break-word">
      <RichTextContent content={cell} />
    </td>
  ))
}
