import { XContentLanguage, type XCreatorsDocument, XCreatorType } from '@/api/models/x-round-document'
import { XCreatorsBlock } from '@/pages/x/components/creators/x-creators-block'
import { XCreatorsEmptyReason } from '@/pages/x/components/creators/x-creators-empty-reason'
import { XCreatorsMatrixCell } from '@/pages/x/components/creators/x-creators-matrix-cell'
import { matchesXCreatorFilter, type XCreatorsFilter } from '@/pages/x/utils/x-creators'
import { X_CREATOR_TYPE_LABELS, X_LANGUAGE_LABELS } from '@/pages/x/utils/x-labels'

type XCreatorsMatrixProps = {
  creators: XCreatorsDocument
  selected: XCreatorsFilter | null
  onSelect: (filter: XCreatorsFilter) => void
}

const TITLE = 'Quem são'

export function XCreatorsMatrix({ creators, selected, onSelect }: XCreatorsMatrixProps) {
  if (creators.creators.length === 0) {
    return (
      <XCreatorsBlock title={TITLE}>
        <XCreatorsEmptyReason creators={creators} />
      </XCreatorsBlock>
    )
  }

  const languages = Object.values(XContentLanguage)
  const types = Object.values(XCreatorType).filter((type) =>
    creators.creators.some((creator) => creator.type === type),
  )

  return (
    <XCreatorsBlock
      title={TITLE}
      subtitle="Número de criadores por tipo e idioma. Toque num número para filtrar a lista"
    >
      <div className="overflow-x-auto rounded-2 bg-card shadow-1">
        <table aria-label={TITLE} className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="text-[11.5px] text-ink-3">
              <th scope="col" className="sticky left-0 bg-card px-3.5 py-2 font-semibold">
                Tipo de criador
              </th>
              {languages.map((language) => (
                <th key={language} scope="col" className="px-2 py-2 text-center font-semibold">
                  {X_LANGUAGE_LABELS[language]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {types.map((type) => (
              <tr key={type} className="border-t border-line">
                <th scope="row" className="sticky left-0 z-10 min-w-32 bg-card px-3.5 py-1.5 font-bold">
                  {X_CREATOR_TYPE_LABELS[type]}
                </th>
                {languages.map((language) => (
                  <td key={language} className="px-2 py-1.5 text-center">
                    <XCreatorsMatrixCell
                      filter={{ type, language }}
                      count={
                        creators.creators.filter((creator) =>
                          matchesXCreatorFilter(creator, { type, language }),
                        ).length
                      }
                      isSelected={selected?.type === type && selected.language === language}
                      onSelect={onSelect}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </XCreatorsBlock>
  )
}
