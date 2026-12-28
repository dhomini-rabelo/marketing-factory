type AnalysisTableProps = {
  caption?: string
  columns: string[]
  rows: string[][]
}

export function AnalysisTable({ caption, columns, rows }: AnalysisTableProps) {
  return (
    <div className="overflow-x-auto rounded-3 bg-card shadow-1">
      <table data-tabela={caption ?? ''} className="w-full border-collapse text-left text-[12.5px]">
        {caption && <caption className="px-3 pb-1 pt-2.5 text-left text-[12.5px] font-bold">{caption}</caption>}
        <thead>
          <tr className="border-b border-line text-[11px] uppercase text-ink-3">
            {columns.map((column) => (
              <th key={column} scope="col" className="px-3 py-1.5 font-bold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join('|')} className="border-b border-line last:border-b-0">
              {row.map((cell, position) => (
                <td key={`${columns[position] ?? position}-${cell}`} className="px-3 py-1.5 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
