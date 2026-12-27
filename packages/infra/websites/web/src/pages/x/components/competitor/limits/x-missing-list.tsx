import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import type { XCompetitor } from '@/api/models/x'
import { XCollectionGap } from '@/pages/x/components/overview/x-collection-gap'

type XMissingListProps = {
  competitor: XCompetitor
}

export function XMissingList({ competitor }: XMissingListProps) {
  const { missing } = competitor.limits

  return (
    <div className="grid gap-1">
      <h4 className="font-bold">O que faltou</h4>
      {missing.length === 0 && <p className={X_EMPTY_CARD_CLASS_NAME}>Nada faltou</p>}
      {missing.length > 0 && (
        <ul
          aria-label="O que faltou"
          className="grid gap-1.5 rounded-2 bg-card px-3.5 py-2.5 shadow-1"
        >
          {missing.map((item, index) => (
            <li key={index}>
              <XCollectionGap field={item.field} competitor={competitor} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
