import type { NewsletterEdition } from '@/api/models/linkedin-competitor'
import { formatPostDate } from '@/pages/channel/linkedin/utils/calculos'
import { sortEditions } from '@/pages/channel/linkedin/utils/calculos-newsletter'
import { CELL_CLASS, HEAD_CELL_CLASS } from '@/pages/seo/utils/table-styles'

type NewsletterEditionsTableProps = {
  editions: NewsletterEdition[]
}

export function NewsletterEditionsTable({ editions }: NewsletterEditionsTableProps) {
  if (editions.length === 0) {
    return (
      <p className="rounded-2 border border-dashed border-line bg-page px-3 py-2 text-[12.5px] italic text-ink-3">nenhuma edição visível</p>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr>
            <th scope="col" className={HEAD_CELL_CLASS}>Data</th>
            <th scope="col" className={HEAD_CELL_CLASS}>Edição</th>
            <th scope="col" className={HEAD_CELL_CLASS}>Link</th>
          </tr>
        </thead>
        <tbody>
          {sortEditions(editions).map((edition) => (
            <tr key={edition.title} data-edicao={edition.title}>
              <td className={`${CELL_CLASS} whitespace-nowrap`}>{edition.publishedAt ? formatPostDate(edition.publishedAt) : 'sem data'}</td>
              <td className={`${CELL_CLASS} max-w-[520px]`}>{edition.title}</td>
              <td className={CELL_CLASS}>
                {edition.url ? (
                  <a href={edition.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
                    abrir edição
                  </a>
                ) : (
                  <span className="text-ink-3">sem link</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
